from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer
import faiss
import numpy as np
from transformers import T5Tokenizer, T5ForConditionalGeneration

app = FastAPI()

# ---------------- CORS ----------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # your Next.js frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- Storage ----------------
documents = []
tfidf = TfidfVectorizer()
tfidf_matrix = None

embedder = SentenceTransformer("all-MiniLM-L6-v2")
faiss_index = None

# LLM
tokenizer = T5Tokenizer.from_pretrained("google/flan-t5-small")
llm = T5ForConditionalGeneration.from_pretrained("google/flan-t5-small")

# ---------------- Chunking ----------------
def chunk_text(text, size=120, overlap=30):
    """Split text into overlapping chunks for better retrieval"""
    words = text.split()
    chunks = []
    for i in range(0, len(words), size - overlap):
        chunks.append(" ".join(words[i:i+size]))
    return chunks

# ---------------- Upload Endpoint ----------------
@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    global documents, tfidf_matrix, faiss_index

    reader = PdfReader(file.file)
    text = ""

    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + " "

    if not text.strip():
        return {"message": "No text found in PDF."}

    # Chunk the text
    documents = chunk_text(text)

    # TF-IDF for keyword search
    tfidf_matrix = tfidf.fit_transform(documents)

    # Embeddings for vector search
    embeddings = embedder.encode(documents)
    faiss_index = faiss.IndexFlatL2(embeddings.shape[1])
    faiss_index.add(np.array(embeddings))

    return {"message": "PDF processed successfully.", "chunks": len(documents)}

# ---------------- Ask Endpoint ----------------
@app.get("/ask")
def ask(question: str, method: str = "tfidf"):
    if not documents:
        return {"answer": "", "citations": [], "error": "No document uploaded yet."}

    # --- Retrieval ---
    if method == "tfidf":
        q_vec = tfidf.transform([question])
        scores = cosine_similarity(q_vec, tfidf_matrix)[0]
        best = np.argsort(scores)[-3:]  # top 3 relevant chunks
    else:
        q_emb = embedder.encode([question])
        _, best = faiss_index.search(np.array(q_emb), 3)
        best = best[0]

    # Deduplicate chunks
    results = [documents[i] for i in best]
    results = list(dict.fromkeys(results))

    # --- LLM Answer Generation ---
    context = " ".join(results)
    prompt = f"""
Context:
{context}

Question:
{question}

Give a short clear answer:
"""

    inputs = tokenizer.encode(prompt, return_tensors="pt", max_length=512, truncation=True)
    outputs = llm.generate(inputs, max_length=200)
    answer = tokenizer.decode(outputs[0], skip_special_tokens=True)

    return {
        "answer": answer,
        "citations": results
    }
