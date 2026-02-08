/**
 * Chatbot Indexer Service
 *
 * Indexes CSV data source content into Pinecone vector database
 * so the chatbot can answer questions about uploaded field data.
 */

import { logger } from '../../../utils/logger';
import { parseDataSourceFile } from '../utils/file-parser';
import { downloadAsBuffer } from '../../../utils/s3Upload';
import { upsertDocumentVectors, deleteDocumentVectors } from '../../chatbot/services/vector.service';
import { IChunk } from '../../chatbot/shared/interface';

/**
 * Convert CSV rows to searchable text chunks
 * Groups data by location/station for better context
 */
function csvRowsToChunks(
  rows: any[],
  columns: string[],
  dataSourceName: string,
  metadata: { stations?: string[]; date_range?: { from?: string; to?: string } }
): IChunk[] {
  const chunks: IChunk[] = [];
  
  // Find key columns for grouping
  const stationCol = columns.find(col => 
    col.toLowerCase().includes('station') || 
    col.toLowerCase().includes('village') ||
    col.toLowerCase().includes('location')
  );
  
  const districtCol = columns.find(col => 
    col.toLowerCase().includes('district')
  );
  
  const talukaCol = columns.find(col => 
    col.toLowerCase().includes('taluka') ||
    col.toLowerCase().includes('block')
  );
  
  const dateCol = columns.find(col => 
    col.toLowerCase().includes('date')
  );

  // Heavy metal columns to highlight
  const heavyMetalCols = columns.filter(col => {
    const lower = col.toLowerCase();
    return lower.includes('arsenic') || lower.includes('as') ||
           lower.includes('lead') || lower.includes('pb') ||
           lower.includes('fluoride') || lower.includes('f') ||
           lower.includes('iron') || lower.includes('fe') ||
           lower.includes('nitrate') || lower.includes('no3') ||
           lower.includes('cadmium') || lower.includes('cd') ||
           lower.includes('chromium') || lower.includes('cr') ||
           lower.includes('mercury') || lower.includes('hg') ||
           lower.includes('manganese') || lower.includes('mn') ||
           lower.includes('zinc') || lower.includes('zn') ||
           lower.includes('copper') || lower.includes('cu') ||
           lower.includes('nickel') || lower.includes('ni') ||
           lower.includes('ph') || lower.includes('tds') ||
           lower.includes('hpi') || lower.includes('mi') || lower.includes('wqi');
  });

  // Create summary chunk with overall statistics
  const summaryText = createSummaryChunk(rows, columns, dataSourceName, metadata, heavyMetalCols);
  chunks.push({ index: 0, text: summaryText, startPosition: 0, endPosition: summaryText.length });

  // Group rows by station/location if available
  if (stationCol) {
    const groupedByStation = new Map<string, any[]>();
    
    for (const row of rows) {
      const station = row[stationCol] || 'Unknown Location';
      if (!groupedByStation.has(station)) {
        groupedByStation.set(station, []);
      }
      groupedByStation.get(station)!.push(row);
    }

    let chunkIndex = 1;
    for (const [station, stationRows] of groupedByStation) {
      const district = districtCol && stationRows[0][districtCol] ? stationRows[0][districtCol] : '';
      const taluka = talukaCol && stationRows[0][talukaCol] ? stationRows[0][talukaCol] : '';
      
      // Create a comprehensive text chunk for this location
      const locationChunk = createLocationChunk(
        station, district, taluka, stationRows, columns, heavyMetalCols, dateCol, dataSourceName
      );
      
      chunks.push({ index: chunkIndex++, text: locationChunk, startPosition: 0, endPosition: locationChunk.length });
    }
  } else {
    // No station column - create chunks of N rows each
    const rowsPerChunk = 20;
    for (let i = 0; i < rows.length; i += rowsPerChunk) {
      const batchRows = rows.slice(i, i + rowsPerChunk);
      const batchText = createBatchChunk(batchRows, columns, heavyMetalCols, i, dataSourceName);
      chunks.push({ index: Math.floor(i / rowsPerChunk) + 1, text: batchText, startPosition: 0, endPosition: batchText.length });
    }
  }

  return chunks;
}

/**
 * Create a summary chunk with overall statistics
 */
function createSummaryChunk(
  rows: any[],
  columns: string[],
  dataSourceName: string,
  metadata: { stations?: string[]; date_range?: { from?: string; to?: string } },
  heavyMetalCols: string[]
): string {
  const lines: string[] = [
    `# Water Quality Data Summary: ${dataSourceName}`,
    '',
    `Total Samples: ${rows.length}`,
    `Parameters Measured: ${columns.length}`,
    `Locations/Stations: ${metadata.stations?.length || 'N/A'}`,
  ];

  if (metadata.date_range?.from && metadata.date_range?.to) {
    lines.push(`Data Period: ${metadata.date_range.from} to ${metadata.date_range.to}`);
  }

  lines.push('', '## Key Parameters:', '');
  
  // Calculate statistics for heavy metal columns
  for (const col of heavyMetalCols.slice(0, 15)) { // Limit to 15 most important
    const values = rows
      .map(r => parseFloat(r[col]))
      .filter(v => !isNaN(v));
    
    if (values.length > 0) {
      const min = Math.min(...values);
      const max = Math.max(...values);
      const avg = values.reduce((a, b) => a + b, 0) / values.length;
      
      lines.push(`- ${col}: Min=${min.toFixed(3)}, Max=${max.toFixed(3)}, Avg=${avg.toFixed(3)}`);
    }
  }

  if (metadata.stations && metadata.stations.length > 0) {
    lines.push('', '## Sampling Locations:', '');
    lines.push(metadata.stations.slice(0, 30).join(', '));
    if (metadata.stations.length > 30) {
      lines.push(`... and ${metadata.stations.length - 30} more locations`);
    }
  }

  return lines.join('\n');
}

/**
 * Create a chunk for a specific location/station
 */
function createLocationChunk(
  station: string,
  district: string,
  taluka: string,
  rows: any[],
  columns: string[],
  heavyMetalCols: string[],
  dateCol: string | undefined,
  dataSourceName: string
): string {
  const locationInfo = [station, taluka, district].filter(Boolean).join(', ');
  
  const lines: string[] = [
    `## Water Quality Data for: ${locationInfo}`,
    `Source: ${dataSourceName}`,
    `Number of Samples: ${rows.length}`,
  ];

  if (dateCol) {
    const dates = rows.map(r => r[dateCol]).filter(Boolean).sort();
    if (dates.length > 0) {
      lines.push(`Sampling Dates: ${dates[0]} to ${dates[dates.length - 1]}`);
    }
  }

  lines.push('', '### Measured Parameters:', '');

  // Add parameter values
  for (const col of heavyMetalCols) {
    const values = rows.map(r => parseFloat(r[col])).filter(v => !isNaN(v));
    
    if (values.length > 0) {
      if (values.length === 1) {
        lines.push(`- ${col}: ${values[0].toFixed(3)}`);
      } else {
        const min = Math.min(...values);
        const max = Math.max(...values);
        const avg = values.reduce((a, b) => a + b, 0) / values.length;
        lines.push(`- ${col}: Min=${min.toFixed(3)}, Max=${max.toFixed(3)}, Avg=${avg.toFixed(3)} (${values.length} samples)`);
      }
    }
  }

  // Add the latest/most recent raw data
  if (rows.length > 0) {
    lines.push('', '### Latest Sample Values:', '');
    const latestRow = rows[rows.length - 1];
    for (const col of heavyMetalCols.slice(0, 10)) {
      if (latestRow[col] !== undefined && latestRow[col] !== '') {
        lines.push(`- ${col}: ${latestRow[col]}`);
      }
    }
  }

  return lines.join('\n');
}

/**
 * Create a chunk for a batch of rows (when no station column exists)
 */
function createBatchChunk(
  rows: any[],
  columns: string[],
  heavyMetalCols: string[],
  startIndex: number,
  dataSourceName: string
): string {
  const lines: string[] = [
    `## Water Quality Samples (Rows ${startIndex + 1} to ${startIndex + rows.length})`,
    `Source: ${dataSourceName}`,
    '',
  ];

  for (const row of rows.slice(0, 10)) { // Max 10 rows per chunk
    const rowData = heavyMetalCols
      .filter(col => row[col] !== undefined && row[col] !== '')
      .map(col => `${col}=${row[col]}`)
      .slice(0, 8)
      .join(', ');
    
    if (rowData) {
      lines.push(`- Sample: ${rowData}`);
    }
  }

  return lines.join('\n');
}

/**
 * Index a data source into Pinecone for chatbot RAG
 */
export async function indexDataSourceForChatbot(
  dataSourceId: number,
  dataSourceName: string,
  filePath: string,
  fileType: 'csv' | 'xlsx' | 'xls'
): Promise<{ success: boolean; chunksIndexed: number; error?: string }> {
  try {
    logger.info(`📚 Indexing data source ${dataSourceId} for chatbot: ${dataSourceName}`);

    // Download file from S3
    const fileBuffer = await downloadAsBuffer(filePath);

    // Parse the file
    const parseResult = await parseDataSourceFile(fileBuffer, fileType);

    if (!parseResult.success || !parseResult.metadata) {
      return { success: false, chunksIndexed: 0, error: parseResult.error || 'Failed to parse file' };
    }

    // Get all rows (need to re-parse to get data)
    const rows = await parseFileToRows(fileBuffer, fileType);

    if (rows.length === 0) {
      logger.warn(`No data rows to index for data source ${dataSourceId}`);
      return { success: true, chunksIndexed: 0 };
    }

    // Convert to chunks
    const chunks = csvRowsToChunks(
      rows,
      parseResult.metadata.columns,
      dataSourceName,
      {
        stations: parseResult.metadata.stations,
        date_range: parseResult.metadata.date_range,
      }
    );

    if (chunks.length === 0) {
      return { success: true, chunksIndexed: 0 };
    }

    // Use negative documentId to distinguish from regular chatbot documents
    // Data source IDs: -1000 - dataSourceId (e.g., dataSource 5 becomes -1005)
    const vectorDocId = -(1000 + dataSourceId);

    // Delete existing vectors for this data source (if re-processing)
    try {
      await deleteDocumentVectors(vectorDocId);
      logger.info(`Cleared existing vectors for data source ${dataSourceId}`);
    } catch (e) {
      // Ignore - might not exist
    }

    // Upsert new vectors
    const vectorIds = await upsertDocumentVectors(
      chunks,
      vectorDocId,
      `[Field Data] ${dataSourceName}`,
      'text/csv'
    );

    logger.info(`✅ Indexed ${chunks.length} chunks (${vectorIds.length} vectors) for data source ${dataSourceId}`);

    return { success: true, chunksIndexed: chunks.length };

  } catch (error: any) {
    logger.error(`❌ Failed to index data source ${dataSourceId}:`, error);
    return { success: false, chunksIndexed: 0, error: error.message };
  }
}

/**
 * Remove data source from chatbot index
 */
export async function removeDataSourceFromChatbot(dataSourceId: number): Promise<void> {
  try {
    const vectorDocId = -(1000 + dataSourceId);
    await deleteDocumentVectors(vectorDocId);
    logger.info(`Removed data source ${dataSourceId} from chatbot index`);
  } catch (error) {
    logger.error(`Failed to remove data source ${dataSourceId} from chatbot index:`, error);
  }
}

/**
 * Parse file to get all data rows
 */
async function parseFileToRows(buffer: Buffer, fileType: 'csv' | 'xlsx' | 'xls'): Promise<any[]> {
  try {
    if (fileType === 'csv') {
      const csvString = buffer.toString('utf-8');
      const lines = csvString.split(/\r?\n/).filter(line => line.trim());
      
      if (lines.length < 2) return [];
      
      const columns = parseCSVLine(lines[0]);
      const rows: any[] = [];
      
      for (let i = 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i]);
        if (values.length > 0 && values.some(v => v)) {
          const row: any = {};
          columns.forEach((col, idx) => {
            row[col] = values[idx] || '';
          });
          rows.push(row);
        }
      }
      
      return rows;
    } else {
      // Excel files
      const XLSX = await import('xlsx');
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      return XLSX.utils.sheet_to_json(sheet);
    }
  } catch (error) {
    logger.error('Error parsing file to rows:', error);
    return [];
  }
}

/**
 * Parse a single CSV line handling quotes
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result;
}
