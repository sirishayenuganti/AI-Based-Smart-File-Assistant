# AI-Based-Smart-File-Assistant
Contextual Querying & Efficient Information Extraction from Multiple Documents

An AI-powered smart document assistant developed during the Infosys Springboard Virtual Internship 6.0.
The system enables users to upload multiple document formats and perform contextual question-answering using a RAG (Retrieval-Augmented Generation) pipeline powered by LangChain, Pinecone, and OpenAI.

📌 Project Overview

This project was developed to simplify document analysis and information retrieval from large collections of files.
The assistant processes documents, generates embeddings, stores them in a vector database, and retrieves relevant information based on user queries.

Supported document formats:

PDF
DOCX
TXT
HTML

The project combines:

Document Processing
Semantic Search
Vector Embeddings
Large Language Models (LLMs)
Full Stack Web Development
🚀 Features
📄 Multi-document upload support
🔍 Semantic similarity search
🤖 AI-powered contextual chatbot
🧠 Retrieval-Augmented Generation (RAG)
🔐 User Authentication (Login / Signup)
📦 Pinecone vector database integration
🌐 Frontend + Backend integration
⚡ Fast and accurate information retrieval
🛠️ Technologies Used
Backend
Python
LangChain
OpenAI API
Pinecone
Sentence Transformers
FastAPI / Flask
Frontend
HTML
CSS
JavaScript
React / Vite
AI & NLP
all-MiniLM-L6-v2 Embedding Model
Retrieval-Augmented Generation (RAG)
📂 Project Structure
AI-Based Smart File Assistant/
│
├── Milestone 1/
│   ├── task1.py
│   ├── task2.py
│   ├── task3.py
│   └── task4.py
│
├── Milestone 2/
│   ├── task5.py
│   ├── task6.py
│   ├── task7.py
│   └── task8.py
│
├── Milestone 3/
│   ├── backend/
│   ├── src/
│   ├── public/
│   └── node_modules/
│
├── data/
├── .venv/
├── package.json
├── vite.config.ts
└── README.md
⚙️ How It Works
1️⃣ Document Processing

Documents are loaded using LangChain document loaders and converted into text.

2️⃣ Text Chunking

Large documents are divided into smaller chunks for efficient retrieval.

3️⃣ Embedding Generation

Text embeddings are generated using the all-MiniLM-L6-v2 model.

4️⃣ Vector Storage

Embeddings are stored in Pinecone vector database.

5️⃣ Contextual Querying

User queries are converted into embeddings and matched against stored vectors.

6️⃣ AI Response Generation

Relevant document chunks are sent to OpenAI LLM to generate context-aware responses.

🧪 Installation & Setup
Clone the Repository
git clone https://github.com/your-username/ai-smart-file-assistant.git
cd ai-smart-file-assistant
Create Virtual Environment
python -m venv .venv
Activate Virtual Environment
Windows (PowerShell)
.\.venv\Scripts\Activate.ps1
Windows (CMD)
.venv\Scripts\activate
Install Dependencies
pip install -r requirements.txt

Or install manually:

pip install langchain langchain-community openai pinecone-client python-dotenv
▶️ Run the Project
Run Backend Tasks
python task1.py
python task2.py
python task3.py
Run Frontend
npm install
npm run dev
📸 Project Screenshots
Landing Page
Signup Page
Login Page
Upload Page
Chatbot Interface

🧩 Challenges Faced
Extracting clean text from PDFs
Handling large document processing
Pinecone vector integration
OpenAI API integration
Frontend-backend communication

These challenges improved debugging, system design, and AI integration skills.

📚 Skills Gained
LangChain & RAG pipeline development
OpenAI API integration
Vector databases & embeddings
Full-stack development
Authentication systems
Problem-solving & debugging
🎯 Future Improvements
Add support for more file formats
Implement voice-based querying
Add chat history storage
Improve response accuracy using advanced embeddings
Deploy using Docker & Cloud platforms
