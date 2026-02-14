#!/usr/bin/env ts-node
/**
 * Reindex Data Sources Script
 * Usage: ts-node reindex-data-sources.ts
 *
 * This script reindexes all data sources for the chatbot RAG system.
 */
import { reindexAll } from '../features/chatbot/services/chatbot-indexer.service';
import { getAvailableDataSources } from '../features/data-sources/shared/queries';
import { parseDataSourceFile } from '../features/data-sources/utils/file-parser';
import { logger } from '../utils/logger';


// Simple chunking utility for tabular data (same as backend)
function generateTextChunks(metadata: any, chunkSize: number = 800): string[] {
  if (!metadata || !metadata.columns || !metadata.preview_rows) return [];
  const rows = metadata.preview_rows;
  const columns = metadata.columns;
  const lines = rows.map((row: any) => columns.map((col: string) => `${col}: ${row[col]}`).join(', '));
  const chunks: string[] = [];
  let current = '';
  for (const line of lines) {
    if ((current + '\n' + line).length > chunkSize && current) {
      chunks.push(current);
      current = '';
    }
    current += (current ? '\n' : '') + line;
  }
  if (current) chunks.push(current);
  return chunks;
}

async function main() {
  logger.info('Starting reindex of all data sources...');
  const namespace = 'nira-global';
  const dataSources = await getAvailableDataSources();
  const allDocs: Array<{ docId: string, chunks: string[] }> = [];

  for (const ds of dataSources) {
    // Download and parse file (simulate)
    // Replace with actual download/parse logic as needed
    const fileBuffer = Buffer.from('Simulated file content for ' + ds.id);
    const parseResult = await parseDataSourceFile(fileBuffer, ds.file_type);
    if (parseResult.success && parseResult.metadata) {
      const chunkSize = 800;
      const chunks = generateTextChunks(parseResult.metadata, chunkSize);
      if (chunks.length > 0) {
        allDocs.push({ docId: String(ds.id), chunks });
      }
    }
  }

  await reindexAll(namespace, allDocs);
  logger.info('Reindex complete.');
}

main().catch(err => {
  logger.error('Reindex failed:', err);
  process.exit(1);
});
