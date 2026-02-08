/**
 * Script to reindex all existing data sources for chatbot
 * 
 * Run with: npx ts-node scripts/reindex-data-sources.ts
 */

import { config as dotenvConfig } from 'dotenv';
dotenvConfig();

import { db } from '../src/database/drizzle';
import { dataSources } from '../src/features/data-sources/shared/schema';
import { indexDataSourceForChatbot } from '../src/features/data-sources/services/chatbot-indexer.service';
import { eq } from 'drizzle-orm';

async function reindexAllDataSources() {
  console.log('🔄 Starting reindex of all data sources for chatbot...\n');

  try {
    // Get all available data sources
    const allDataSources = await db
      .select({
        id: dataSources.id,
        filename: dataSources.filename,
        file_path: dataSources.file_path,
        file_type: dataSources.file_type,
        status: dataSources.status,
      })
      .from(dataSources)
      .where(eq(dataSources.status, 'available'));

    console.log(`📊 Found ${allDataSources.length} available data sources\n`);

    let successCount = 0;
    let failCount = 0;
    let totalChunks = 0;

    for (const ds of allDataSources) {
      console.log(`\n📁 Processing: ${ds.filename} (ID: ${ds.id})`);
      
      try {
        const result = await indexDataSourceForChatbot(
          ds.id,
          ds.filename,
          ds.file_path,
          ds.file_type as 'csv' | 'xlsx' | 'xls'
        );

        if (result.success) {
          console.log(`   ✅ Indexed ${result.chunksIndexed} chunks`);
          successCount++;
          totalChunks += result.chunksIndexed;
        } else {
          console.log(`   ❌ Failed: ${result.error}`);
          failCount++;
        }
      } catch (error: any) {
        console.log(`   ❌ Error: ${error.message}`);
        failCount++;
      }

      // Small delay between files to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.log('\n' + '='.repeat(50));
    console.log('📊 REINDEX SUMMARY:');
    console.log(`   Total data sources: ${allDataSources.length}`);
    console.log(`   Successfully indexed: ${successCount}`);
    console.log(`   Failed: ${failCount}`);
    console.log(`   Total chunks created: ${totalChunks}`);
    console.log('='.repeat(50) + '\n');

    process.exit(0);
  } catch (error: any) {
    console.error('❌ Fatal error:', error.message);
    process.exit(1);
  }
}

// Run the script
reindexAllDataSources();
