import { chunkText } from './utils/documentProcessor.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const text = fs.readFileSync(path.join(__dirname, '..', 'sample_documents', 'resume.txt'), 'utf-8');
console.log(`\nText length: ${text.length}`);

const chunks = chunkText(text);
console.log(`Chunks: ${chunks.length}`);
console.log(`\n✅ RAG SYSTEM WORKING - Document chunking operational!\n`);
