import os
import json
import sqlite3
import re
from datetime import datetime
from typing import List, Optional, Dict, Any
from dotenv import load_dotenv
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_openai import ChatOpenAI
from langchain_pinecone import PineconeVectorStore
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_classic.chains.combine_documents import create_stuff_documents_chain
from langchain_classic.chains import create_retrieval_chain
from langchain_classic.chains.history_aware_retriever import create_history_aware_retriever
from langchain_core.runnables.history import RunnableWithMessageHistory
from langchain_core.chat_history import BaseChatMessageHistory
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage

# Load environment variables
load_dotenv()

# Database path
DATABASE = 'users.db'

def clean_answer_text(answer: str) -> str:
    """
    Remove the CITATIONS & SOURCES section from the answer text
    since we'll display sources separately in the UI
    """
    try:
        # Remove the CITATIONS & SOURCES section
        citations_pattern = r'\*\*CITATIONS & SOURCES:\*\*.*?(?=\n\n|\Z)'
        cleaned_answer = re.sub(citations_pattern, '', answer, flags=re.DOTALL | re.IGNORECASE)
        
        # Clean up extra whitespace
        cleaned_answer = re.sub(r'\n\s*\n\s*\n', '\n\n', cleaned_answer)
        cleaned_answer = cleaned_answer.strip()
        
        return cleaned_answer
        
    except Exception as e:
        print(f"⚠️ Error cleaning answer text: {e}")
        return answer

def parse_citations_from_answer(answer: str, context_docs: List) -> List[Dict[str, Any]]:
    """
    Parse citations from LLM answer and match them with context documents
    
    Args:
        answer: The LLM response containing citations
        context_docs: List of retrieved documents from RAG
    
    Returns:
        List of source dictionaries with document, chunk_index, and content_preview
    """
    sources = []
    
    try:
        # Check if the answer indicates information is not available
        not_available_patterns = [
            r"the requested information is not available",
            r"information is not available in the provided documents",
            r"not available in the provided documents",
            r"cannot find.*in the documents",
            r"no information.*in the documents"
        ]
        
        answer_lower = answer.lower()
        for pattern in not_available_patterns:
            if re.search(pattern, answer_lower):
                print("ℹ️ Answer indicates information not available - returning empty sources")
                return []
        
        # Look for the CITATIONS & SOURCES section
        citations_pattern = r'\*\*CITATIONS & SOURCES:\*\*\s*(.*?)(?=\n\n|\Z)'
        citations_match = re.search(citations_pattern, answer, re.DOTALL | re.IGNORECASE)
        
        if citations_match:
            citations_text = citations_match.group(1).strip()
            
            # Parse individual source lines (e.g., "- Source 1: Document name, section")
            source_lines = re.findall(r'-\s*Source\s*\d*:\s*([^,\n]+)(?:,\s*([^\n]+))?', citations_text, re.IGNORECASE)
            
            # Create a mapping of document names from context (group by document name)
            doc_mapping = {}
            for i, doc in enumerate(context_docs):
                if hasattr(doc, 'metadata') and doc.metadata:
                    source_name = doc.metadata.get('source', 'Unknown')
                    # Clean up the source name (remove path, keep just filename)
                    clean_name = os.path.basename(source_name)
                    
                    # Only keep the first occurrence of each document (avoid duplicate chunks)
                    if clean_name.lower() not in doc_mapping:
                        doc_mapping[clean_name.lower()] = {
                            'document': clean_name,
                            'chunk_index': doc.metadata.get('chunk_index', i),
                            'content_preview': doc.page_content[:100] + "..." if len(doc.page_content) > 100 else doc.page_content,
                            'full_content': doc.page_content
                        }
            
            # Match parsed citations with actual documents
            for source_line in source_lines:
                doc_name = source_line[0].strip()
                section = source_line[1].strip() if source_line[1] else ""
                
                # Try to find matching document
                matched_doc = None
                for clean_name, doc_info in doc_mapping.items():
                    if doc_name.lower() in clean_name or clean_name in doc_name.lower():
                        matched_doc = doc_info
                        break
                
                if matched_doc:
                    # Avoid duplicates by document name only (not chunk)
                    if not any(s['document'] == matched_doc['document'] for s in sources):
                        sources.append({
                            'document': matched_doc['document'],
                            'chunk_index': matched_doc['chunk_index'],
                            'content_preview': matched_doc['content_preview']
                        })
        
        # If no citations found in the structured format, fall back to context docs (but avoid duplicates)
        if not sources and context_docs:
            print("⚠️ No structured citations found, using context documents as fallback")
            seen_docs = set()
            for i, doc in enumerate(context_docs):
                if hasattr(doc, 'metadata') and doc.metadata:
                    source_name = doc.metadata.get('source', 'Unknown')
                    clean_name = os.path.basename(source_name)
                    
                    # Only add each document once (avoid duplicate chunks)
                    if clean_name not in seen_docs:
                        seen_docs.add(clean_name)
                        sources.append({
                            'document': clean_name,
                            'chunk_index': doc.metadata.get('chunk_index', i),
                            'content_preview': doc.page_content[:100] + "..." if len(doc.page_content) > 100 else doc.page_content
                        })
        
        print(f"✅ Parsed {len(sources)} unique sources from LLM response")
        return sources
        
    except Exception as e:
        print(f"❌ Error parsing citations: {e}")
        # Fallback to context documents (avoid duplicates)
        sources = []
        if context_docs:
            seen_docs = set()
            for i, doc in enumerate(context_docs):
                if hasattr(doc, 'metadata') and doc.metadata:
                    source_name = doc.metadata.get('source', 'Unknown')
                    clean_name = os.path.basename(source_name)
                    
                    if clean_name not in seen_docs:
                        seen_docs.add(clean_name)
                        sources.append({
                            'document': clean_name,
                            'chunk_index': doc.metadata.get('chunk_index', i),
                            'content_preview': doc.page_content[:100] + "..." if len(doc.page_content) > 100 else doc.page_content
                        })
        return sources

# System template based on your Milestone 2 system_template.py
SYSTEM_TEMPLATE = """
You are a AI assistant.

use only the documents mention in the query do not use other documents
If no document mentioned use most relevant retrieved document to answer the query.
If the answer is not present in the context, clearly say:
  "The requested information is not available in the provided documents." 

## RESPONSE FORMAT:
For every query, structure your response as follows:

**SUMMARY:**
[Provide a concise explanation based on the retrieved sources]

**CITATIONS & SOURCES:**
provide document name from which you have extracted the summary 
- Source 1: [Document name, section/article]
[List all sources used] do not repeat 

## IMPORTANT
- Do NOT include the citations section if the answer is unavailable.
"""

class CustomChatMessageHistory(BaseChatMessageHistory):
    """Custom chat message history that stores messages in the main users.db database"""
    
    def __init__(self, session_id: str, user_id: int):
        self.session_id = session_id
        self.user_id = user_id
        self._messages: List[BaseMessage] = []
        self._load_messages()
    
    def _load_messages(self):
        """Load messages from database"""
        try:
            conn = sqlite3.connect(DATABASE)
            cursor = conn.cursor()
            
            cursor.execute('''
                SELECT message_type, content, sources, created_at 
                FROM chat_messages 
                WHERE session_id = ? AND user_id = ? 
                ORDER BY created_at ASC
            ''', (self.session_id, self.user_id))
            
            rows = cursor.fetchall()
            conn.close()
            
            self._messages = []
            for row in rows:
                message_type, content, sources_json, created_at = row
                
                if message_type == 'human':
                    message = HumanMessage(content=content)
                else:  # ai
                    message = AIMessage(content=content)
                
                # Add timestamp and sources as additional attributes
                message.timestamp = created_at
                if sources_json:
                    try:
                        message.sources = json.loads(sources_json)
                    except json.JSONDecodeError:
                        message.sources = []
                
                self._messages.append(message)
                
        except Exception as e:
            print(f"❌ Error loading messages: {e}")
            self._messages = []
    
    @property
    def messages(self) -> List[BaseMessage]:
        """Return the list of messages"""
        return self._messages
    
    def add_message(self, message: BaseMessage) -> None:
        """Add a message to the history and save to database"""
        try:
            conn = sqlite3.connect(DATABASE)
            cursor = conn.cursor()
            
            # Determine message type
            message_type = 'human' if isinstance(message, HumanMessage) else 'ai'
            
            # Extract sources if available
            sources_json = None
            if hasattr(message, 'sources') and message.sources:
                sources_json = json.dumps(message.sources)
            
            # Insert message into database
            cursor.execute('''
                INSERT INTO chat_messages (session_id, user_id, message_type, content, sources)
                VALUES (?, ?, ?, ?, ?)
            ''', (self.session_id, self.user_id, message_type, message.content, sources_json))
            
            conn.commit()
            conn.close()
            
            # Add to in-memory list
            self._messages.append(message)
            
        except Exception as e:
            print(f"❌ Error adding message: {e}")
    
    def clear(self) -> None:
        """Clear all messages for this session"""
        try:
            conn = sqlite3.connect(DATABASE)
            cursor = conn.cursor()
            
            cursor.execute('''
                DELETE FROM chat_messages 
                WHERE session_id = ? AND user_id = ?
            ''', (self.session_id, self.user_id))
            
            conn.commit()
            conn.close()
            
            # Clear in-memory list
            self._messages = []
            
        except Exception as e:
            print(f"❌ Error clearing messages: {e}")

class RAGService:
    def __init__(self):
        """Initialize the RAG service with embeddings and LLM"""
        self.embeddings = None
        self.llm = None
        self._initialize_models()
    
    def _initialize_models(self):
        """Initialize embeddings and LLM models"""
        try:
            print("🔄 Initializing RAG service...")
            
            # Check for required API keys
            if not os.getenv("PINECONE_API_KEY") or not os.getenv("OPENAI_API_KEY"):
                raise ValueError("PINECONE_API_KEY and/or OPENAI_API_KEY not found in .env file")
            
            # Initialize embeddings (same as document processing)
            self.embeddings = HuggingFaceEmbeddings(
                model_name="sentence-transformers/all-MiniLM-L6-v2"
            )
            print("✅ Embeddings model loaded")
            
            # Initialize LLM
            self.llm = ChatOpenAI(
                model="gpt-3.5-turbo",
                temperature=0.3,
                streaming=False
            )
            print("✅ OpenAI LLM loaded")
            
            print("✅ RAG service initialized successfully")
            
        except Exception as e:
            print(f"❌ Error initializing RAG service: {e}")
            raise
    
    def create_rag_chain(self, user_index_name: str):
        """Create a RAG chain for a specific user's index"""
        try:
            print(f"🔗 Creating RAG chain for index: {user_index_name}")
            
            # Connect to user's Pinecone index
            vectorstore = PineconeVectorStore.from_existing_index(
                index_name=user_index_name,
                embedding=self.embeddings
            )
            print(f"✅ Connected to vectorstore: {user_index_name}")
            
            # Create retriever
            retriever = vectorstore.as_retriever(search_kwargs={"k": 5})
            print("✅ Created retriever with k=5")
            
            # Create history-aware retriever prompt
            rephrase_prompt = ChatPromptTemplate.from_messages([
                MessagesPlaceholder(variable_name="chat_history"),
                ("user", "{input}"),
                ("user", "Given the above conversation, generate a concise, standalone search query to look up information relevant to the conversation.")
            ])
            
            # Create history-aware retriever
            history_aware_retriever = create_history_aware_retriever(
                self.llm, retriever, rephrase_prompt
            )
            print("✅ Created history-aware retriever")
            
            # Create final prompt template
            final_prompt = ChatPromptTemplate.from_messages([
                ("system", SYSTEM_TEMPLATE + "\n\n**Context from retrieved documents:**\n{context}"),
                MessagesPlaceholder(variable_name="chat_history"),
                ("user", "{input}"),
            ])
            
            # Create question-answer chain
            question_answer_chain = create_stuff_documents_chain(self.llm, final_prompt)
            print("✅ Created question-answer chain")
            
            # Create final RAG chain
            rag_chain = create_retrieval_chain(history_aware_retriever, question_answer_chain)
            print("✅ RAG chain created successfully")
            
            return rag_chain
            
        except Exception as e:
            print(f"❌ Error creating RAG chain: {e}")
            raise
    
    def get_session_history(self, session_id: str, user_id: int):
        """Get chat history for a session using custom SQLite implementation"""
        try:
            return CustomChatMessageHistory(session_id=session_id, user_id=user_id)
        except Exception as e:
            print(f"❌ Error getting session history: {e}")
            raise
    
    def create_conversational_chain(self, user_index_name: str, user_id: int):
        """Create a conversational RAG chain with memory"""
        try:
            # Get the base RAG chain
            rag_chain = self.create_rag_chain(user_index_name)
            
            # Create conversational chain with message history
            def get_session_history_wrapper(session_id: str):
                return self.get_session_history(session_id, user_id)
            
            conversational_rag_chain = RunnableWithMessageHistory(
                rag_chain,
                get_session_history_wrapper,
                input_messages_key="input",
                history_messages_key="chat_history",
                output_messages_key="answer",
            )
            
            print("✅ Conversational RAG chain created successfully")
            return conversational_rag_chain
            
        except Exception as e:
            print(f"❌ Error creating conversational chain: {e}")
            raise
    
    def query(self, user_index_name: str, session_id: str, user_id: int, question: str):
        """Process a query and return response with chat history"""
        try:
            print(f"🔍 Processing query for session: {session_id}")
            
            # Create conversational chain
            conversational_chain = self.create_conversational_chain(user_index_name, user_id)
            
            # Process the query
            response = conversational_chain.invoke(
                {"input": question},
                config={"configurable": {"session_id": session_id}}
            )
            
            # Extract answer and context
            answer = response.get("answer", "")
            context = response.get("context", [])
            
            # Parse citations from LLM answer instead of using raw context
            parsed_sources = parse_citations_from_answer(answer, context)
            
            # Clean the answer text to remove citations section
            cleaned_answer = clean_answer_text(answer)
            
            # Store the AI message with parsed sources in the database
            try:
                # Get the session history
                history = self.get_session_history(session_id, user_id)
                
                # The conversational chain already added the AI message to history
                # We need to update the last AI message with cleaned content and sources
                if history.messages and isinstance(history.messages[-1], AIMessage):
                    # Update the last AI message in the database with cleaned content and sources
                    conn = sqlite3.connect(DATABASE)
                    cursor = conn.cursor()
                    
                    # Get the last AI message ID for this session
                    cursor.execute('''
                        SELECT id FROM chat_messages 
                        WHERE session_id = ? AND user_id = ? AND message_type = 'ai'
                        ORDER BY created_at DESC LIMIT 1
                    ''', (session_id, user_id))
                    
                    result = cursor.fetchone()
                    if result:
                        message_id = result[0]
                        
                        # Update with cleaned content and sources
                        sources_json = json.dumps(parsed_sources) if parsed_sources else None
                        cursor.execute('''
                            UPDATE chat_messages 
                            SET content = ?, sources = ?
                            WHERE id = ?
                        ''', (cleaned_answer, sources_json, message_id))
                        
                        conn.commit()
                        print(f"✅ Updated AI message with {len(parsed_sources)} sources in database")
                    
                    conn.close()
                    
                    # Update the in-memory message as well
                    history.messages[-1].content = cleaned_answer
                    history.messages[-1].sources = parsed_sources
                
            except Exception as e:
                print(f"⚠️ Error updating AI message with sources: {e}")
            
            print(f"✅ Query processed successfully. Found {len(parsed_sources)} parsed sources")
            
            return {
                "answer": cleaned_answer,
                "sources": parsed_sources,
                "session_id": session_id
            }
            
        except Exception as e:
            print(f"❌ Error processing query: {e}")
            raise
    
    def get_chat_history(self, session_id: str, user_id: int):
        """Get chat history for a session"""
        try:
            history = self.get_session_history(session_id, user_id)
            messages = []
            
            for message in history.messages:
                messages.append({
                    "type": "human" if isinstance(message, HumanMessage) else "ai",
                    "content": message.content,
                    "timestamp": getattr(message, 'timestamp', None),
                    "sources": getattr(message, 'sources', [])
                })
            
            return messages
            
        except Exception as e:
            print(f"❌ Error getting chat history: {e}")
            return []
    
    def clear_chat_history(self, session_id: str, user_id: int):
        """Clear chat history for a session"""
        try:
            history = self.get_session_history(session_id, user_id)
            history.clear()
            print(f"✅ Chat history cleared for session: {session_id}")
            return True
        except Exception as e:
            print(f"❌ Error clearing chat history: {e}")
            return False

# Global RAG service instance
rag_service = RAGService()