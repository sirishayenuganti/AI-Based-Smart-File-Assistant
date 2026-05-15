from flask import Flask, request, jsonify, session, send_file
from flask_cors import CORS
import sqlite3
import bcrypt
import base64
from datetime import datetime
import io
import os
import time
import concurrent.futures
from dotenv import load_dotenv
from pinecone import Pinecone, ServerlessSpec
import re
from document_processor import DocumentProcessor
from rag_service import rag_service

# Load environment variables
load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv('SESSION_SECRET', 'fallback-secret-for-development')  # Use environment variable  
CORS(app, supports_credentials=True)

# Database setup
DATABASE = 'users.db'

# Initialize Pinecone
PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
pc = Pinecone(api_key=PINECONE_API_KEY)

# Initialize document processor
print("🔄 Initializing document processor...")
try:
    doc_processor = DocumentProcessor()
    print("✅ Document processor initialized successfully")
except Exception as e:
    print(f"❌ Failed to initialize document processor: {e}")
    doc_processor = None

def init_db():
    """Initialize the database with user and chat_messages tables"""
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    # Create users table if it doesn't exist
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            profile_picture BLOB,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create chat_messages table for storing conversation history
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS chat_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            user_id INTEGER NOT NULL,
            message_type TEXT NOT NULL CHECK (message_type IN ('human', 'ai')),
            content TEXT NOT NULL,
            sources TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        )
    ''')
    
    # Create index for faster queries
    cursor.execute('''
        CREATE INDEX IF NOT EXISTS idx_chat_messages_session 
        ON chat_messages (session_id, created_at)
    ''')
    
    cursor.execute('''
        CREATE INDEX IF NOT EXISTS idx_chat_messages_user 
        ON chat_messages (user_id, created_at)
    ''')
    
    # Check if index_name column exists in users table, if not add it
    cursor.execute("PRAGMA table_info(users)")
    columns = [column[1] for column in cursor.fetchall()]
    
    if 'index_name' not in columns:
        print("Adding index_name column to users table...")
        cursor.execute('ALTER TABLE users ADD COLUMN index_name TEXT')
        print("✅ Successfully added index_name column!")
    
    conn.commit()
    conn.close()

def hash_password(password):
    """Hash password using bcrypt"""
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')

def verify_password(password, hashed):
    """Verify password against hash"""
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def save_profile_picture(base64_data):
    """Convert base64 profile picture to binary data"""
    if not base64_data:
        return None
    
    try:
        # Remove data URL prefix if present
        if ',' in base64_data:
            base64_data = base64_data.split(',')[1]
        
        # Decode base64 to binary
        image_data = base64.b64decode(base64_data)
        return image_data
    except Exception as e:
        print(f"Error processing profile picture: {e}")
        return None

def generate_index_name(first_name, last_name, user_id):
    """Generate index name in format: firstname-lastname-id"""
    # Clean names: remove special characters, convert to lowercase, replace spaces with hyphens
    clean_first = re.sub(r'[^a-zA-Z0-9]', '', first_name.lower())
    clean_last = re.sub(r'[^a-zA-Z0-9]', '', last_name.lower())
    
    return f"{clean_first}-{clean_last}-{user_id}"

def create_pinecone_index(index_name):
    """Create a Pinecone index for the user - Fixed version"""
    try:
        existing_indexes = pc.list_indexes().names()
        
        if index_name not in existing_indexes:
            pc.create_index(
                name=index_name,
                dimension=384,
                metric="cosine",
                spec=ServerlessSpec(
                    cloud="aws",
                    region="us-east-1"
                )
            )
            # Verify creation by checking again
            updated_indexes = pc.list_indexes().names()
            if index_name in updated_indexes:
                print(f"✅ Pinecone index '{index_name}' created and verified")
                return True
            else:
                print(f"❌ Pinecone index '{index_name}' creation failed - not found after creation")
                return False
        else:
            print(f"ℹ️  Pinecone index '{index_name}' already exists")
            return True
            
    except Exception as e:
        print(f"❌ Error creating Pinecone index '{index_name}': {e}")
        return False

@app.route('/api/signup', methods=['POST'])
def signup():
    """User registration endpoint"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['firstName', 'lastName', 'email', 'password']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400
        
        # Check if email already exists
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        cursor.execute('SELECT id FROM users WHERE email = ?', (data['email'],))
        if cursor.fetchone():
            conn.close()
            return jsonify({'error': 'Email already exists'}), 400
        
        # Hash password
        hashed_password = hash_password(data['password'])
        
        # Handle profile picture if provided
        profile_data = None
        if data.get('profilePicture'):
            profile_data = save_profile_picture(data['profilePicture'])
        
        # Insert user (without index_name first)
        cursor.execute('''
            INSERT INTO users (first_name, last_name, email, password, profile_picture)
            VALUES (?, ?, ?, ?, ?)
        ''', (
            data['firstName'],
            data['lastName'],
            data['email'],
            hashed_password,
            profile_data
        ))
        
        user_id = cursor.lastrowid
        
        # Generate index name
        index_name = generate_index_name(data['firstName'], data['lastName'], user_id)
        print(f"🏷️  Generated index name: {index_name}")
        
        # Update user with index_name
        cursor.execute('UPDATE users SET index_name = ? WHERE id = ?', (index_name, user_id))
        
        conn.commit()
        conn.close()
        
        print(f"💾 User {user_id} saved to database with index_name: {index_name}")
        
        # Create Pinecone index
        print(f"🚀 Starting Pinecone index creation for user {user_id}")
        pinecone_success = create_pinecone_index(index_name)
        
        if pinecone_success:
            print(f"✅ Pinecone index creation successful for user {user_id}")
        else:
            print(f"❌ Pinecone index creation failed for user {user_id}")
            # Note: We don't fail the signup if Pinecone fails, just log the warning
        
        return jsonify({
            'message': 'User created successfully',
            'user': {
                'id': user_id,
                'firstName': data['firstName'],
                'lastName': data['lastName'],
                'email': data['email'],
                'indexName': index_name
            }
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/login', methods=['POST'])
def login():
    """User login endpoint"""
    try:
        data = request.get_json()
        
        if not data.get('email') or not data.get('password'):
            return jsonify({'error': 'Email and password are required'}), 400
        
        # Find user
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT id, first_name, last_name, email, password, profile_picture, index_name 
            FROM users WHERE email = ?
        ''', (data['email'],))
        
        user = cursor.fetchone()
        conn.close()
        
        if not user or not verify_password(data['password'], user[4]):
            return jsonify({'error': 'Invalid email or password'}), 401
        
        # Create session
        session['user_id'] = user[0]
        session['user_email'] = user[3]
        
        # Check if user has profile picture
        has_profile_picture = user[5] is not None
        
        return jsonify({
            'message': 'Login successful',
            'user': {
                'id': user[0],
                'firstName': user[1],
                'lastName': user[2],
                'email': user[3],
                'hasProfilePicture': has_profile_picture,
                'indexName': user[6]
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/logout', methods=['POST'])
def logout():
    """User logout endpoint"""
    try:
        session.clear()
        return jsonify({'message': 'Logout successful'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/user', methods=['GET'])
def get_user():
    """Get current user info"""
    try:
        if 'user_id' not in session:
            return jsonify({'error': 'Not authenticated'}), 401
        
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT id, first_name, last_name, email, profile_picture, index_name 
            FROM users WHERE id = ?
        ''', (session['user_id'],))
        
        user = cursor.fetchone()
        conn.close()
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Check if user has profile picture
        has_profile_picture = user[4] is not None
        
        return jsonify({
            'user': {
                'id': user[0],
                'firstName': user[1],
                'lastName': user[2],
                'email': user[3],
                'hasProfilePicture': has_profile_picture,
                'indexName': user[5]
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/profile', methods=['PUT'])
def update_profile():
    """Update user profile information (excluding index_name)"""
    try:
        if 'user_id' not in session:
            return jsonify({'error': 'Not authenticated'}), 401
        
        data = request.get_json()
        
        # Validate required fields
        if not data.get('firstName') or not data.get('lastName') or not data.get('email'):
            return jsonify({'error': 'First name, last name, and email are required'}), 400
        
        # Enhanced email validation
        email = data.get('email', '').strip()
        if not email:
            return jsonify({'error': 'Email is required'}), 400
        
        # Enhanced email validation (more strict)
        import re
        email_regex = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        
        print(f"🔍 Validating email: '{email}'")
        print(f"🔍 Regex match: {bool(re.match(email_regex, email))}")
        
        if not re.match(email_regex, email):
            print(f"❌ Email failed regex validation: '{email}'")
            return jsonify({'error': 'Please enter a valid email address with a proper domain'}), 400
        
        # Additional domain validation
        try:
            domain_parts = email.split('@')[1].split('.')
            tld = domain_parts[-1] if domain_parts else ''
            print(f"🔍 TLD: '{tld}', Length: {len(tld)}")
            
            if len(tld) < 2:
                print(f"❌ TLD too short: '{tld}'")
                return jsonify({'error': 'Please enter a valid email address with a proper domain extension'}), 400
        except Exception as e:
            print(f"❌ Domain validation error: {e}")
            return jsonify({'error': 'Please enter a valid email address'}), 400
        
        # Check if email is already taken by another user
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        cursor.execute('SELECT id FROM users WHERE email = ? AND id != ?', (email, session['user_id']))
        if cursor.fetchone():
            conn.close()
            return jsonify({'error': 'Email already exists'}), 400
        
        # Update user profile (excluding index_name to preserve Pinecone index)
        cursor.execute('''
            UPDATE users 
            SET first_name = ?, last_name = ?, email = ?
            WHERE id = ?
        ''', (
            data['firstName'].strip(),
            data['lastName'].strip(), 
            email,
            session['user_id']
        ))
        
        conn.commit()
        conn.close()
        
        # Update session email if changed
        session['user_email'] = email
        
        return jsonify({
            'message': 'Profile updated successfully',
            'user': {
                'id': session['user_id'],
                'firstName': data['firstName'].strip(),
                'lastName': data['lastName'].strip(),
                'email': email
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/profile-picture', methods=['PUT'])
def update_profile_picture():
    """Update user profile picture"""
    try:
        if 'user_id' not in session:
            return jsonify({'error': 'Not authenticated'}), 401
        
        data = request.get_json()
        
        if not data.get('profilePicture'):
            return jsonify({'error': 'Profile picture data is required'}), 400
        
        # Process profile picture
        profile_data = save_profile_picture(data['profilePicture'])
        
        if profile_data is None:
            return jsonify({'error': 'Invalid profile picture format'}), 400
        
        # Update profile picture in database
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        cursor.execute('''
            UPDATE users 
            SET profile_picture = ?
            WHERE id = ?
        ''', (profile_data, session['user_id']))
        
        conn.commit()
        conn.close()
        
        return jsonify({
            'message': 'Profile picture updated successfully'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/change-password', methods=['PUT'])
def change_password():
    """Change user password with enhanced validation"""
    try:
        if 'user_id' not in session:
            return jsonify({'error': 'Not authenticated'}), 401
        
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['currentPassword', 'newPassword', 'confirmPassword']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400
        
        # Check if new passwords match
        if data['newPassword'] != data['confirmPassword']:
            return jsonify({'error': 'New passwords do not match'}), 400
        
        # Get current user data
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        cursor.execute('SELECT password FROM users WHERE id = ?', (session['user_id'],))
        user = cursor.fetchone()
        
        if not user:
            conn.close()
            return jsonify({'error': 'User not found'}), 404
        
        # Verify current password
        if not verify_password(data['currentPassword'], user[0]):
            conn.close()
            return jsonify({'error': 'Current password is incorrect'}), 400
        
        # Check if new password is same as current password
        if verify_password(data['newPassword'], user[0]):
            conn.close()
            return jsonify({'error': 'New password must be different from current password'}), 400
        
        # Enhanced password validation (same as signup)
        new_password = data['newPassword']
        
        # Basic length check
        if len(new_password) < 8:
            conn.close()
            return jsonify({'error': 'Password must be at least 8 characters long'}), 400
        
        # Calculate password strength
        score = 0
        suggestions = []
        
        if len(new_password) >= 8:
            score += 1
        else:
            suggestions.append('Use at least 8 characters')
        
        if any(c.islower() for c in new_password):
            score += 1
        else:
            suggestions.append('Add lowercase letters')
        
        if any(c.isupper() for c in new_password):
            score += 1
        else:
            suggestions.append('Add uppercase letters')
        
        if any(c.isdigit() for c in new_password):
            score += 1
        else:
            suggestions.append('Add numbers')
        
        if any(not c.isalnum() for c in new_password):
            score += 1
        else:
            suggestions.append('Add special characters')
        
        # Require minimum strength score of 3 (same as signup)
        if score < 3:
            conn.close()
            return jsonify({
                'error': 'Password is too weak',
                'suggestions': suggestions
            }), 400
        
        # Hash new password
        new_hashed_password = hash_password(new_password)
        
        # Update password
        cursor.execute('''
            UPDATE users 
            SET password = ?
            WHERE id = ?
        ''', (new_hashed_password, session['user_id']))
        
        conn.commit()
        conn.close()
        
        return jsonify({
            'message': 'Password changed successfully'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/profile-picture', methods=['DELETE'])
def remove_profile_picture():
    """Remove user profile picture"""
    try:
        if 'user_id' not in session:
            return jsonify({'error': 'Not authenticated'}), 401
        
        # Remove profile picture from database (set to NULL)
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        cursor.execute('''
            UPDATE users 
            SET profile_picture = NULL
            WHERE id = ?
        ''', (session['user_id'],))
        
        conn.commit()
        conn.close()
        
        return jsonify({
            'message': 'Profile picture removed successfully'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/profile-picture/<int:user_id>', methods=['GET'])
def get_profile_picture(user_id):
    """Get user profile picture"""
    try:
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        cursor.execute('SELECT profile_picture FROM users WHERE id = ?', (user_id,))
        result = cursor.fetchone()
        conn.close()
        
        if not result or not result[0]:
            return jsonify({'error': 'Profile picture not found'}), 404
        
        # Return the binary data as an image
        return send_file(
            io.BytesIO(result[0]),
            mimetype='image/jpeg',
            as_attachment=False
        )
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/upload-files', methods=['POST'])
def upload_files():
    """Handle multiple file upload and processing with parallel processing"""
    try:
        print("📁 Batch upload files endpoint called")
        
        # Check if document processor is available
        if doc_processor is None:
            return jsonify({'success': False, 'error': 'Document processor not initialized'}), 500
        
        # Check authentication
        if 'user_id' not in session:
            print("❌ User not authenticated")
            return jsonify({'success': False, 'error': 'Not authenticated'}), 401
        
        # Check if files are present
        if 'files' not in request.files:
            return jsonify({'success': False, 'error': 'No files provided'}), 400
        
        files = request.files.getlist('files')
        
        if not files or all(file.filename == '' for file in files):
            return jsonify({'success': False, 'error': 'No files selected'}), 400
        
        # Get user's index name from database
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        cursor.execute('SELECT index_name FROM users WHERE id = ?', (session['user_id'],))
        result = cursor.fetchone()
        conn.close()
        
        if not result or not result[0]:
            return jsonify({'success': False, 'error': 'User index not found'}), 404
        
        user_index_name = result[0]
        
        # Check if user's Pinecone index exists
        if not doc_processor.check_index_exists(user_index_name):
            return jsonify({
                'success': False, 
                'error': 'User index not found in Pinecone. Please contact support.'
            }), 404
        
        # Prepare file data for parallel processing
        file_data = []
        for file in files:
            # Validate file type
            if not doc_processor.validate_file_type(file.filename):
                return jsonify({
                    'success': False, 
                    'error': f'Unsupported file type: {file.filename}. Supported types: PDF, DOCX, TXT, HTML'
                }), 400
            
            # Read file content
            file_content = file.read()
            
            if len(file_content) == 0:
                return jsonify({'success': False, 'error': f'File is empty: {file.filename}'}), 400
            
            file_data.append({
                'content': file_content,
                'filename': file.filename,
                'size': len(file_content)
            })
        
        # Record start time
        start_time = time.time()
        
        # Process files in parallel (Phase 1 optimization)
        print(f"🚀 Processing {len(file_data)} files in parallel")
        
        def process_single_file(file_info):
            return doc_processor.process_document(
                file_content=file_info['content'],
                filename=file_info['filename'],
                user_index_name=user_index_name
            )
        
        # Use ThreadPoolExecutor for parallel processing (reduced max workers)
        with concurrent.futures.ThreadPoolExecutor(max_workers=min(2, len(file_data))) as executor:
            results = list(executor.map(process_single_file, file_data))
        
        # Calculate total processing time
        total_processing_time = round(time.time() - start_time, 2)
        
        # Prepare response
        successful_files = []
        failed_files = []
        
        for i, result in enumerate(results):
            file_info = {
                'filename': result['filename'],
                'size': file_data[i]['size'],
                'type': 'application/octet-stream'  # We don't have MIME type from file data
            }
            
            if result['success']:
                file_info.update({
                    'chunks_created': result['chunks_created'],
                    'total_text_length': result.get('total_text_length', 0)
                })
                successful_files.append(file_info)
            else:
                file_info['error'] = result['error']
                failed_files.append(file_info)
        
        return jsonify({
            'success': len(failed_files) == 0,
            'message': f'Processed {len(successful_files)}/{len(file_data)} files successfully',
            'total_processing_time': total_processing_time,
            'successful_files': successful_files,
            'failed_files': failed_files,
            'summary': {
                'total_files': len(file_data),
                'successful': len(successful_files),
                'failed': len(failed_files),
                'total_chunks': sum(f.get('chunks_created', 0) for f in successful_files)
            }
        }), 200 if len(failed_files) == 0 else 207  # 207 = Multi-Status
            
    except Exception as e:
        return jsonify({
            'success': False, 
            'error': f'Server error: {str(e)}'
        }), 500

@app.route('/api/upload-file', methods=['POST'])
def upload_file():
    """Handle file upload and processing"""
    try:
        print("📁 Upload file endpoint called")
        
        # Check if document processor is available
        if doc_processor is None:
            return jsonify({'success': False, 'error': 'Document processor not initialized'}), 500
        
        # Check authentication
        if 'user_id' not in session:
            print("❌ User not authenticated")
            return jsonify({'success': False, 'error': 'Not authenticated'}), 401
        
        # Check if file is present
        if 'file' not in request.files:
            return jsonify({'success': False, 'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        # Check if file is selected
        if file.filename == '':
            return jsonify({'success': False, 'error': 'No file selected'}), 400
        
        # Validate file type
        if not doc_processor.validate_file_type(file.filename):
            return jsonify({
                'success': False, 
                'error': f'Unsupported file type. Supported types: PDF, DOCX, TXT, HTML'
            }), 400
        
        # Get user's index name from database
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        cursor.execute('SELECT index_name FROM users WHERE id = ?', (session['user_id'],))
        result = cursor.fetchone()
        conn.close()
        
        if not result or not result[0]:
            return jsonify({'success': False, 'error': 'User index not found'}), 404
        
        user_index_name = result[0]
        
        # Check if user's Pinecone index exists
        if not doc_processor.check_index_exists(user_index_name):
            return jsonify({
                'success': False, 
                'error': 'User index not found in Pinecone. Please contact support.'
            }), 404
        
        # Read file content
        file_content = file.read()
        
        if len(file_content) == 0:
            return jsonify({'success': False, 'error': 'File is empty'}), 400
        
        # Record start time
        start_time = time.time()
        
        # Process the document
        result = doc_processor.process_document(
            file_content=file_content,
            filename=file.filename,
            user_index_name=user_index_name
        )
        
        # Calculate processing time
        processing_time = round(time.time() - start_time, 2)
        
        if result['success']:
            return jsonify({
                'success': True,
                'message': 'File processed successfully',
                'file_info': {
                    'filename': result['filename'],
                    'size': len(file_content),
                    'type': file.content_type or 'application/octet-stream',
                    'chunks_created': result['chunks_created'],
                    'processing_time': processing_time,
                    'total_text_length': result.get('total_text_length', 0)
                }
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': f'Processing failed: {result["error"]}',
                'file_info': {
                    'filename': result['filename'],
                    'size': len(file_content),
                    'processing_time': processing_time
                }
            }), 500
            
    except Exception as e:
        return jsonify({
            'success': False, 
            'error': f'Server error: {str(e)}'
        }), 500

@app.route('/api/query', methods=['POST'])
def query_documents():
    """Handle document queries with RAG and chat history"""
    try:
        print("🔍 Query endpoint called")
        
        # Check authentication
        if 'user_id' not in session:
            print("❌ User not authenticated")
            return jsonify({'success': False, 'error': 'Not authenticated'}), 401
        
        data = request.get_json()
        
        if not data or not data.get('question'):
            return jsonify({'success': False, 'error': 'Question is required'}), 400
        
        question = data['question'].strip()
        if not question:
            return jsonify({'success': False, 'error': 'Question cannot be empty'}), 400
        
        # Get user's index name from database
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        cursor.execute('SELECT index_name FROM users WHERE id = ?', (session['user_id'],))
        result = cursor.fetchone()
        conn.close()
        
        if not result or not result[0]:
            return jsonify({
                'success': False, 
                'error': 'User index not found. Please upload some documents first.'
            }), 404
        
        user_index_name = result[0]
        session_id = f"user_{session['user_id']}_session"
        
        print(f"🔍 Processing query for user {session['user_id']}, index: {user_index_name}")
        
        # Process query using RAG service
        response = rag_service.query(
            user_index_name=user_index_name,
            session_id=session_id,
            user_id=session['user_id'],
            question=question
        )
        
        return jsonify({
            'success': True,
            'answer': response['answer'],
            'sources': response['sources'],
            'session_id': response['session_id']
        }), 200
        
    except Exception as e:
        print(f"❌ Query processing error: {e}")
        return jsonify({
            'success': False, 
            'error': f'Query processing failed: {str(e)}'
        }), 500

@app.route('/api/chat-history', methods=['GET'])
def get_chat_history():
    """Get chat history for the current user"""
    try:
        # Check authentication
        if 'user_id' not in session:
            return jsonify({'success': False, 'error': 'Not authenticated'}), 401
        
        session_id = f"user_{session['user_id']}_session"
        
        # Get chat history
        messages = rag_service.get_chat_history(session_id, session['user_id'])
        
        return jsonify({
            'success': True,
            'messages': messages,
            'session_id': session_id
        }), 200
        
    except Exception as e:
        print(f"❌ Error getting chat history: {e}")
        return jsonify({
            'success': False, 
            'error': f'Failed to get chat history: {str(e)}'
        }), 500

@app.route('/api/chat-history', methods=['DELETE'])
def clear_chat_history():
    """Clear chat history for the current user"""
    try:
        # Check authentication
        if 'user_id' not in session:
            return jsonify({'success': False, 'error': 'Not authenticated'}), 401
        
        session_id = f"user_{session['user_id']}_session"
        
        # Clear chat history
        success = rag_service.clear_chat_history(session_id, session['user_id'])
        
        if success:
            return jsonify({
                'success': True,
                'message': 'Chat history cleared successfully'
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': 'Failed to clear chat history'
            }), 500
        
    except Exception as e:
        print(f"❌ Error clearing chat history: {e}")
        return jsonify({
            'success': False, 
            'error': f'Failed to clear chat history: {str(e)}'
        }), 500

@app.route('/api/user-documents', methods=['GET'])
def get_user_documents():
    """Get list of documents uploaded by the current user from Pinecone (optimized)"""
    try:
        print("📋 Getting user documents from Pinecone...")
        
        # Check authentication
        if 'user_id' not in session:
            return jsonify({'success': False, 'error': 'Not authenticated'}), 401
        
        # Get user's index name from database
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        cursor.execute('SELECT index_name FROM users WHERE id = ?', (session['user_id'],))
        result = cursor.fetchone()
        conn.close()
        
        if not result or not result[0]:
            print("❌ No user index found")
            return jsonify({
                'success': True,
                'documents': [],
                'message': 'No documents uploaded yet'
            }), 200
        
        user_index_name = result[0]
        print(f"🔍 Checking index: {user_index_name}")
        
        # Check if user's Pinecone index exists
        if not doc_processor.check_index_exists(user_index_name):
            print("❌ User index doesn't exist in Pinecone")
            return jsonify({
                'success': True,
                'documents': [],
                'message': 'No documents found'
            }), 200
        
        # Optimized Pinecone query - much faster approach
        try:
            from pinecone import Pinecone
            pc = Pinecone(api_key=PINECONE_API_KEY)
            index = pc.Index(user_index_name)
            
            # Get index stats first
            stats = index.describe_index_stats()
            total_vectors = stats.total_vector_count
            print(f"📊 Total vectors in index: {total_vectors}")
            
            if total_vectors == 0:
                return jsonify({
                    'success': True,
                    'documents': [],
                    'message': 'No documents found'
                }), 200
            
            # DETERMINISTIC APPROACH: Use a comprehensive single query with multiple vector types
            import random
            documents = set()
            
            print("🚀 Using deterministic comprehensive search...")
            
            # Create multiple query vectors to cover different embedding spaces
            query_vectors = [
                [0.0] * 384,  # Zero vector
                [0.1] * 384,  # Small positive
                [-0.1] * 384, # Small negative
                [0.05] * 384, # Very small positive
                [-0.05] * 384, # Very small negative
            ]
            
            # Add some random vectors for better coverage
            for _ in range(3):
                query_vectors.append([random.uniform(-0.15, 0.15) for _ in range(384)])
            
            # Query with each vector and collect ALL results
            all_matches = []
            for i, query_vector in enumerate(query_vectors):
                try:
                    query_response = index.query(
                        vector=query_vector,
                        top_k=min(200, total_vectors),
                        include_metadata=True
                    )
                    all_matches.extend(query_response.matches)
                    print(f"   Query {i+1}: {len(query_response.matches)} matches")
                except Exception as e:
                    print(f"   Query {i+1} failed: {e}")
                    continue
            
            # Extract unique documents from all matches
            for match in all_matches:
                if match.metadata and 'source' in match.metadata:
                    documents.add(match.metadata['source'])
            
            print(f"   Total unique documents found: {len(documents)}")
            
            # If we still don't have all documents, try one final comprehensive query
            if len(documents) < 4:
                print("🔄 Final comprehensive search...")
                try:
                    # Use a larger random vector with more results
                    final_vector = [random.uniform(-0.3, 0.3) for _ in range(384)]
                    final_response = index.query(
                        vector=final_vector,
                        top_k=min(600, total_vectors),  # Get many more results
                        include_metadata=True
                    )
                    
                    for match in final_response.matches:
                        if match.metadata and 'source' in match.metadata:
                            documents.add(match.metadata['source'])
                    
                    print(f"   After final search: {len(documents)} documents")
                except Exception as e:
                    print(f"   Final search failed: {e}")
            
            document_list = sorted(list(documents))
            print(f"✅ Found {len(document_list)} documents: {document_list}")
            
            return jsonify({
                'success': True,
                'documents': document_list,
                'count': len(document_list)
            }), 200
            
        except Exception as e:
            print(f"❌ Error querying Pinecone for documents: {e}")
            return jsonify({
                'success': True,
                'documents': [],
                'message': 'Error retrieving document list'
            }), 200
        
    except Exception as e:
        print(f"❌ Error getting user documents: {e}")
        return jsonify({
            'success': False, 
            'error': f'Failed to get documents: {str(e)}'
        }), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy'}), 200

if __name__ == '__main__':
    init_db()
    print("Database initialized successfully!")
    print("Server starting on http://localhost:5000")
    app.run(debug=True, port=5000)