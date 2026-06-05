import { extractTextFromPdf } from './utils/documentProcessor.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function run() {
  try {
    const pdfPath = path.join(__dirname, 'uploads', '79e728ff-f16a-45da-95ab-94cea15b6517.pdf');
    const text = await extractTextFromPdf(pdfPath);
    console.log('✅ PDF parsing successful!');
    console.log(`Length of extracted text: ${text.length} characters`);
    console.log('Sample text:', text.substring(0, 100) + '...');
  } catch (err) {
    console.error('❌ PDF parsing failed:', err);
  }
}

run();
