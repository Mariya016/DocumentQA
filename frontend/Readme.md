Document Question-Answering System

A web-based system that allows users to upload PDFs and ask questions. The system retrieves answers from the document using TF-IDF and embedding-based vector retrieval, and optionally generates answers using an LLM (Flan-T5). Each answer is accompanied by citations from the document.

Features

Upload PDF documents.

Ask questions about the uploaded content.

Retrieve answers using:

Keyword-based retrieval (TF-IDF)

Embedding-based retrieval (Sentence Transformers + FAISS)

Optional LLM-based answer generation.

Display cited document chunks for transparency.

Compare retrieval methods with evaluation metrics.

Technologies Used

Frontend: Next.js (React)
Backend: FastAPI (Python)
Vector Storage: FAISS
Text Embeddings: Sentence Transformers (all-MiniLM-L6-v2)
LLM: Flan-T5 (google/flan-t5-small)
Others: PyPDF, scikit-learn

Project Structure:
The DocumentQA project is organized into two main components: a backend and a frontend. The backend directory contains the FastAPI server implementation, with main.py serving as the primary entry point for handling API requests, along with a venv directory that stores the Python virtual environment. The frontend directory contains the Next.js application responsible for the user interface, including the app folder where page.tsx defines the main page layout and functionality, as well as configuration files such as package.json and next.config.js. At the root level, the project includes README.md for overall documentation, Design.md for system design details, Evaluation.md for evaluation and comparison results, and evaluation_table.docx as an optional file containing a detailed evaluation table.

Setup Instructions
Backend (FastAPI)

Activate virtual environment:

cd backend
venv\Scripts\activate


Install dependencies:

pip install -r requirements.txt


Run the backend server:

python -m uvicorn main:app --reload


The backend will run at: http://127.0.0.1:8000
Swagger UI: http://127.0.0.1:8000/docs

Frontend (Next.js)

Install dependencies:

cd frontend
npm install


Run the development server:

npm run dev


The frontend will run at: http://localhost:3000

Usage

Open the frontend in a browser.

Upload a PDF document.

Ask questions in the input box.

Select the retrieval method (tfidf or embedding).

View the answer and cited chunks from the document.