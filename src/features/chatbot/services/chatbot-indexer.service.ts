/**
 * Chatbot Indexer Service
 * Handles indexing and cleanup of data sources for RAG (Retrieval-Augmented Generation)
 * Uses Pinecone for vector storage
 */

import { logger } from '../../../utils/logger';
import { niraNamespace } from './pinecone.service';
import { embedTexts } from './embedding.service';

/**
 * Index a document's content for retrieval
 * Generates embeddings and stores in Pinecone
 * @param namespace - Namespace for the document (e.g., 'nira-global')
 * @param docId - Unique document ID
 * @param chunks - Array of text chunks to index
 */
export async function indexDocument(namespace: string, docId: string, chunks: string[]): Promise<void> {
  try {
    if (!chunks || chunks.length === 0) {
      logger.warn(`No chunks to index for document ${docId}`);
      return;
    }

    logger.info(`📝 Indexing ${chunks.length} chunks for document ${docId}...`);

    // Generate embeddings for all chunks
    const embeddings = await embedTexts(chunks);
    logger.info(`✅ Generated ${embeddings.length} embeddings for document ${docId}`);

    // Prepare vectors for Pinecone
    const vectors = chunks.map((chunk, index) => ({
      id: `${docId}_${index}`,
      values: embeddings[index],
      metadata: {
        documentId: parseInt(docId),
        documentName: `Document ${docId}`,
        chunkIndex: index,
        totalChunks: chunks.length,
        text: chunk,
      },
    }));

    // Upsert vectors in Pinecone
    await niraNamespace.upsert(vectors);
    logger.info(`✅ Indexed document ${docId} in namespace ${namespace} with ${chunks.length} chunks.`);
  } catch (error) {
    logger.error(`❌ Failed to index document ${docId}:`, error);
    throw error;
  }
}

/**
 * Remove all indexed data for a document
 * @param namespace - Namespace
 * @param docId - Document ID
 */
export async function cleanupDocument(namespace: string, docId: string): Promise<void> {
  try {
    logger.info(`🗑️ Cleaning up index for document ${docId}...`);

    // Delete vectors from Pinecone
    // Delete up to 100 vectors (typical max chunks per document)
    for (let i = 0; i < 100; i++) {
      const vectorId = `${docId}_${i}`;
      try {
        await niraNamespace.deleteOne(vectorId);
      } catch (e) {
        // Vector doesn't exist, continue
        break;
      }
    }
    
    logger.info(`✅ Cleaned up index for document ${docId} in namespace ${namespace}.`);
  } catch (error) {
    logger.error(`❌ Failed to cleanup document ${docId}:`, error);
    throw error;
  }
}

/**
 * Reindex all data sources (manual trigger)
 * Warning: This is an expensive operation for large datasets
 * @param namespace - Namespace
 * @param allDocs - Array of { docId, chunks }
 */
export async function reindexAll(namespace: string, allDocs: Array<{ docId: string; chunks: string[] }>): Promise<void> {
  try {
    logger.info(`🔄 Starting reindex of ${allDocs.length} documents...`);

    let totalChunks = 0;
    for (const { docId, chunks } of allDocs) {
      await indexDocument(namespace, docId, chunks);
      totalChunks += chunks.length;
    }

    logger.info(`✅ Reindexed all documents in namespace ${namespace}. Total chunks: ${totalChunks}`);
  } catch (error) {
    logger.error(`❌ Failed to reindex documents:`, error);
    throw error;
  }
}
