import os
import tempfile
import time
from typing import Tuple, List, Dict, Any
from dotenv import load_dotenv
from pinecone import Pinecone

from langchain_community.document_loaders import (
    TextLoader,
    UnstructuredHTMLLoader,
    UnstructuredWordDocumentLoader,
    PyMuPDFLoader
)

from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings

# Load environment variables
load_dotenv()

class DocumentProcessor:
    def __init__(self):
        """Initialize the document processor with embeddings and text splitter"""
        try:
            # Initialize Pinecone
            self.pinecone_api_key = os.getenv("PINECONE_API_KEY")
            if not self.pinecone_api_key:
                raise ValueError("PINECONE_API_KEY not found in environment variables")
            
            self.pc = Pinecone(api_key=self.pinecone_api_key)
            print("✅ Pinecone initialized successfully")
            
            # Initialize text splitter first (fast)
            self.splitter = RecursiveCharacterTextSplitter(
                chunk_size=2000,
                chunk_overlap=200,
                separators=["\n\n", "\n", ".", " ", ""]
            )
            print("✅ Text splitter initialized successfully")
            
            # Initialize embedding model (this may take time on first run)
            print("🔄 Loading embedding model... (this may take a moment on first run)")
            self.embeddings = HuggingFaceEmbeddings(
                model_name="sentence-transformers/all-MiniLM-L6-v2"
            )
            print("✅ Embedding model loaded successfully")
            print("✅ Document processor fully initialized")
            
        except Exception as e:
            print(f"❌ Error initializing DocumentProcessor: {e}")
            raise
    
    def get_loader_for_file(self, file_path: str, filename: str):
        """Get appropriate LangChain loader based on file extension"""
        file_extension = filename.lower().split('.')[-1]
        
        if file_extension == "txt":
            return TextLoader(file_path, encoding="utf-8")
        elif file_extension in ["html", "htm"]:
            return UnstructuredHTMLLoader(file_path)
        elif file_extension == "docx":
            return UnstructuredWordDocumentLoader(file_path)
        elif file_extension == "pdf":
            return PyMuPDFLoader(file_path)
        else:
            raise ValueError(f"Unsupported file type: {file_extension}")
    
    def process_document(self, file_content: bytes, filename: str, user_index_name: str) -> Dict[str, Any]:
        """
        Process a document and store it in the user's Pinecone index
        
        Args:
            file_content: Binary content of the uploaded file
            filename: Original filename
            user_index_name: User's Pinecone index name
            
        Returns:
            Dictionary with processing results
        """
        temp_file_path = None
        
        try:
            # Create temporary file
            with tempfile.NamedTemporaryFile(delete=False, suffix=f".{filename.split('.')[-1]}") as temp_file:
                temp_file.write(file_content)
                temp_file_path = temp_file.name
            
            # Get appropriate loader
            loader = self.get_loader_for_file(temp_file_path, filename)
            
            # Load document
            docs = loader.load()
            
            # Combine all text
            full_text = ""
            for doc in docs:
                full_text += doc.page_content + "\n"
            
            if not full_text.strip():
                raise ValueError("No text content found in the document")
            
            # Split into chunks
            chunks = self.splitter.split_text(full_text)
            
            if not chunks:
                raise ValueError("No chunks created from the document")
            
            # Pre-filter empty/whitespace chunks (Phase 1 optimization)
            filtered_chunks = [chunk.strip() for chunk in chunks if chunk.strip()]
            
            if not filtered_chunks:
                raise ValueError("No valid chunks after filtering empty content")
            
            print(f"📊 Chunks: {len(chunks)} → {len(filtered_chunks)} after filtering")
            
            # Get Pinecone index
            index = self.pc.Index(user_index_name)
            
            # Batch embedding generation (Phase 1 optimization)
            vectors_to_insert = self._generate_embeddings_batch(filtered_chunks, filename)
            
            # Batch upsert to Pinecone (Phase 1 optimization)
            self._batch_upsert_vectors(index, vectors_to_insert)
            
            return {
                "success": True,
                "chunks_created": len(filtered_chunks),
                "total_text_length": len(full_text),
                "filename": filename
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "filename": filename
            }
            
        finally:
            # Clean up temporary file
            if temp_file_path and os.path.exists(temp_file_path):
                try:
                    os.unlink(temp_file_path)
                except Exception as e:
                    print(f"Warning: Could not delete temporary file {temp_file_path}: {e}")
    
    def _generate_embeddings_batch(self, chunks: List[str], filename: str) -> List[Dict[str, Any]]:
        """
        Generate embeddings with optimized small batches
        """
        vectors_to_insert = []
        
        # Use very small batches for better performance
        batch_size = 4  # Small batches seem to work better
        
        print(f"🚀 Processing {len(chunks)} chunks in small batches of {batch_size}")
        
        # Process chunks in small batches
        for i in range(0, len(chunks), batch_size):
            batch_chunks = chunks[i:i + batch_size]
            
            if i % (batch_size * 10) == 0:  # Progress update every 10 batches
                print(f"⚡ Processing batch {i//batch_size + 1}/{(len(chunks) + batch_size - 1)//batch_size}")
            
            # Generate embeddings for small batch
            batch_embeddings = self.embeddings.embed_documents(batch_chunks)
            
            # Process batch results
            for j, (chunk, embedding) in enumerate(zip(batch_chunks, batch_embeddings)):
                chunk_index = i + j
                vector_id = f"{filename}_{chunk_index}_{hash(chunk) % 1000000}"
                
                vectors_to_insert.append({
                    "id": vector_id,
                    "values": embedding,
                    "metadata": {
                        "text": chunk,
                        "source": filename,
                        "chunk_index": chunk_index
                    }
                })
        
        print(f"✅ Completed embedding generation for {len(chunks)} chunks")
        return vectors_to_insert
    
    def _batch_upsert_vectors(self, index, vectors_to_insert: List[Dict[str, Any]]):
        """
        Upsert vectors to Pinecone in batches for optimal performance
        """
        batch_size = 100  # Pinecone recommended batch size
        
        print(f"📤 Upserting {len(vectors_to_insert)} vectors in batches of {batch_size}")
        
        # Upsert in batches
        for i in range(0, len(vectors_to_insert), batch_size):
            upsert_start_time = time.time()
            batch_vectors = vectors_to_insert[i:i + batch_size]
            
            print(f"📤 Upserting batch {i//batch_size + 1}/{(len(vectors_to_insert) + batch_size - 1)//batch_size} ({len(batch_vectors)} vectors)")
            
            # Convert to Pinecone format
            upsert_data = [
                (vector["id"], vector["values"], vector["metadata"])
                for vector in batch_vectors
            ]
            
            # Upsert batch
            index.upsert(upsert_data)
            
            upsert_time = time.time() - upsert_start_time
            print(f"   📊 Upsert took {upsert_time:.2f}s for {len(batch_vectors)} vectors")
        
        print(f"✅ Successfully upserted {len(vectors_to_insert)} vectors")
    
    def validate_file_type(self, filename: str) -> bool:
        """Validate if the file type is supported"""
        supported_extensions = ["txt", "html", "htm", "docx", "pdf"]
        file_extension = filename.lower().split('.')[-1]
        return file_extension in supported_extensions
    
    def check_index_exists(self, index_name: str) -> bool:
        """Check if a Pinecone index exists"""
        try:
            existing_indexes = self.pc.list_indexes().names()
            return index_name in existing_indexes
        except Exception as e:
            print(f"Error checking index existence: {e}")
            return False