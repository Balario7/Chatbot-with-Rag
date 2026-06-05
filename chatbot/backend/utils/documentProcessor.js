// =====================================================
// DOCUMENT PROCESSOR
// =====================================================

import pdfParse from 'pdf-parse';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

// =====================================================
// TEXT EXTRACTION FROM FILES
// =====================================================

/**
 * Extract text from PDF file
 */
export async function extractTextFromPdf(filePath) {
  try {
    const pdfBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(pdfBuffer);
    return data.text.trim();
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error(`Failed to process PDF: ${error.message}`);
  }
}

/**
 * Extract text from plain text file
 */
export async function extractTextFromTxt(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return content.trim();
  } catch (error) {
    console.error('Error reading text file:', error);
    throw new Error(`Failed to read text file: ${error.message}`);
  }
}

/**
 * Extract text from image using OCR (fallback: return file info)
 * Note: For production, integrate Tesseract.js or Google Vision API
 */
export async function extractTextFromImage(filePath) {
  try {
    // Check if file is a valid image
    const metadata = await sharp(filePath).metadata();
    
    // For now, return image metadata and filename
    // In production, use OCR service like Tesseract.js
    const fileName = path.basename(filePath);
    const imageInfo = `[Image: ${fileName}] (${metadata.width}x${metadata.height}, ${metadata.format})\n`;
    
    console.warn(`⚠️  Image OCR not implemented. Using filename: ${fileName}`);
    return imageInfo + 'Please add OCR capability to extract text from images.';
  } catch (error) {
    console.error('Error processing image:', error);
    throw new Error(`Failed to process image: ${error.message}`);
  }
}

/**
 * Extract text based on file type
 */
export async function extractText(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  switch (ext) {
    case '.pdf':
      return await extractTextFromPdf(filePath);
    case '.txt':
      return await extractTextFromTxt(filePath);
    case '.jpg':
    case '.jpeg':
    case '.png':
    case '.webp':
    case '.gif':
      return await extractTextFromImage(filePath);
    default:
      throw new Error(`Unsupported file type: ${ext}`);
  }
}

// =====================================================
// TEXT CHUNKING WITH OVERLAP
// =====================================================

/**
 * Split text into chunks with overlap
 */
export function chunkText(text, chunkSize = 500, overlap = 100) {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    let chunk = text.substring(start, end);

    // Try to break at sentence boundary if possible
    if (end < text.length) {
      const lastPeriod = chunk.lastIndexOf('.');
      const lastNewline = chunk.lastIndexOf('\n');
      const breakPoint = Math.max(lastPeriod, lastNewline);

      if (breakPoint > chunkSize * 0.7) {
        chunk = text.substring(start, start + breakPoint + 1);
      }
    }

    chunk = chunk.trim();
    if (chunk.length > 0) {
      chunks.push(chunk);
    }

    // Move to next chunk with overlap
    const step = Math.max(1, chunk.length - overlap);
    start += step;
  }

  return chunks.filter(c => c.length > 0);
}

// =====================================================
// FILE VALIDATION
// =====================================================

/**
 * Validate file before processing
 */
export function validateFile(file) {
  const ALLOWED_TYPES = {
    'application/pdf': '.pdf',
    'text/plain': '.txt',
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif'
  };

  const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

  if (!ALLOWED_TYPES[file.mimetype]) {
    throw new Error(`File type not supported. Allowed: PDF, TXT, JPG, PNG, WEBP, GIF`);
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File size exceeds maximum limit of 50MB`);
  }

  return true;
}

/**
 * Clean up temporary file
 */
export function cleanupFile(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error('Error cleaning up file:', error);
  }
}

export default {
  extractText,
  extractTextFromPdf,
  extractTextFromTxt,
  extractTextFromImage,
  chunkText,
  validateFile,
  cleanupFile
};
