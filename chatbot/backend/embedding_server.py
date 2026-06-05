"""
Optional Python Embedding Service for RAG
This service provides high-quality embeddings using sentence-transformers
Run this as a background process for better embedding quality

Usage:
    python embedding_server.py

The Node.js backend will communicate with this service via stdio
"""

import sys
import json
from sentence_transformers import SentenceTransformer
import os

# Force CPU usage
os.environ["CUDA_VISIBLE_DEVICES"] = ""

# Load model once
print("Loading embedding model...", file=sys.stderr)
model = SentenceTransformer('all-MiniLM-L6-v2', device='cpu')
print("✅ Model loaded", file=sys.stderr)

def get_embedding(text):
    """Generate embedding for text"""
    try:
        embedding = model.encode(text, convert_to_numpy=True).tolist()
        return {
            'success': True,
            'embedding': embedding,
            'dimensions': len(embedding)
        }
    except Exception as e:
        return {
            'success': False,
            'error': str(e)
        }

# Main loop
print("Ready", file=sys.stderr)
while True:
    try:
        line = input()
        if not line.strip():
            continue
        
        data = json.loads(line)
        text = data.get('text', '')
        
        result = get_embedding(text)
        print(json.dumps(result))
        sys.stdout.flush()
        
    except json.JSONDecodeError:
        print(json.dumps({'success': False, 'error': 'Invalid JSON'}))
        sys.stdout.flush()
    except KeyboardInterrupt:
        print("Shutting down...", file=sys.stderr)
        sys.exit(0)
    except Exception as e:
        print(json.dumps({'success': False, 'error': str(e)}))
        sys.stdout.flush()
