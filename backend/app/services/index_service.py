from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_qdrant import QdrantVectorStore
from dotenv import load_dotenv
import os

load_dotenv()    
class IndexService:

    def index_pdf(self, file_path: str):

        print("🚀 Starting Indexing...")

        # Load PDF
        loader = PyPDFLoader(file_path)
        docs = loader.load()

        # Split
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200
        )

        full_text = "\n".join([doc.page_content for doc in docs])

        chunks = text_splitter.create_documents([full_text])

        # Embedding
        api_key = os.getenv("GOOGLE_API_KEY")
        #why embedder?
        embedder = GoogleGenerativeAIEmbeddings(
            model="gemini-embedding-2-preview",
            google_api_key=api_key
        )

        # Store
        QdrantVectorStore.from_documents(
            documents=chunks,
            embedding=embedder,
            url="http://localhost:6333",
            collection_name="Learning_RAG",
        )

        return "👉 Indexing Done"