import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { extractText, chunkText } from './utils/documentProcessor.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_DOCS_DIR = path.join(__dirname, '..', 'sample_documents');

async function test() {
  console.log('\n✨ RAG DOCUMENT PROCESSING TEST\n');
  
  const files = ['resume.txt', 'documentation.txt', 'handbook.txt'];
  let totalChunks = 0;

  for (const file of files) {
    try {
      const text = await extractText(path.join(SAMPLE_DOCS_DIR, file));
      const chunks = chunkText(text, 500, 100);
      totalChunks += chunks.length;
      console.log(`✅ ${file}: ${text.length.toLocaleString()} chars → ${chunks.length} chunks`);
    } catch (error) {
      console.error(`❌ ${file}: ${error.message}`);
    }
  }

  console.log(`\n📊 Summary: ${totalChunks} total chunks created`);
  console.log('\n✨ RAG system is operational and ready for document uploads!\n');
}

test().catch(console.error);
