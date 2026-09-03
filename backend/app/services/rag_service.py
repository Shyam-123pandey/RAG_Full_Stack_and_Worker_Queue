from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_qdrant import QdrantVectorStore
from openai import OpenAI
from dotenv import load_dotenv
import os


load_dotenv()  # Load environment variables from .env file
class RAGService:
    def __init__(self):
        #step 1: create an embedder instance to convert text into vector embeddings
        self.embedder = GoogleGenerativeAIEmbeddings(
            model="gemini-embedding-2-preview",
            google_api_key=os.getenv("GOOGLE_API_KEY")
        )
        #step 2: create a vector store instance to interact with the Qdrant vector database
        self.vectorstore = QdrantVectorStore.from_existing_collection(  # create a vector store instance from an existing collection , why existing collection?
            embedding=self.embedder,
            url="http://localhost:6333",
            collection_name="Learning_RAG"
        )

        self.client = OpenAI(
            api_key=os.getenv("GOOGLE_API_KEY"),
            base_url="https://generativelanguage.googleapis.com/v1beta/"
        )

    def ask(self, query: str):

        results = self.vectorstore.similarity_search(query)

        context = "\n\n".join([
            f"{doc.page_content}"
            for doc in results
        ])

        SYSTEM_PROMPT = f"""
        You are a helpful AI assistant.

        Answer the user's question using ONLY the information provided in the context below.

        Rules:
        1. Do not use information outside the provided context.
        2. If the answer is not available in the context, clearly say:
        "I couldn't find this information in the provided document."
        3. Give a clear, accurate, and well-structured answer.
        4. When relevant, provide helpful tips or key points based ONLY on the context.
        5. Mention the relevant page number(s) when the information is available.
        6. Do not make up facts, page numbers, or information.

        Context:
        {context}
        """

        response = self.client.chat.completions.create(
            model="gemini-2.5-flash",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": query}
            ]
        )

        return response.choices[0].message.content