Design Document

Document Question-Answering System

1. Overview

This project implements a web-based Document Question-Answering system that enables users to upload PDF files and ask natural language questions about their content. The system retrieves relevant text segments from the document and returns answers with supporting context. Two retrieval approaches—TF-IDF and embedding-based semantic search—are implemented and compared.

2. Architecture

The system follows a client-server architecture.
The frontend is developed using Next.js and provides the user interface for file upload, question input, method selection, and result display.
The backend is implemented using FastAPI and handles document processing, retrieval, and optional answer generation.
Communication between frontend and backend occurs through REST APIs.

3. Document Processing

Uploaded PDFs are parsed using PyPDF to extract text. The extracted text is divided into fixed-size overlapping chunks to preserve context and improve retrieval accuracy. These chunks form the document knowledge base.

4. Retrieval Methods

TF-IDF Retrieval:
Text chunks are vectorized using TF-IDF. Cosine similarity is computed between the user query and document chunks to retrieve the most relevant segments.

Embedding-Based Retrieval:
SentenceTransformer is used to generate dense embeddings for document chunks and queries. FAISS enables efficient similarity search over embeddings.

5. Answer Generation

The system supports extractive answering by returning top-ranked chunks. Optionally, a language model (Flan-T5) can generate concise answers using retrieved chunks as context.

6. Evaluation

System performance is evaluated using predefined questions. Results from TF-IDF, embedding retrieval, and LLM output are manually labeled as Good, Partial, or Bad based on relevance and correctness.

7. Design Considerations

TF-IDF offers simplicity and speed, while embedding-based retrieval provides better semantic understanding. The optional LLM improves answer fluency but increases computational cost.