from fastapi import APIRouter, UploadFile, File
from app.services.index_service import IndexService
import shutil

router = APIRouter()
indexer = IndexService() #create an instance of the IndexService class to use its methods in the route handler

@router.post("/upload")
def upload_pdf(file: UploadFile = File(...)):

    file_path = f"temp_{file.filename}" 

    with open(file_path, "wb") as buffer: #create a temporary file to store the uploaded PDF
        shutil.copyfileobj(file.file, buffer)  #shutil is used to copy the uploaded file to the temporary file

    result = indexer.index_pdf(file_path) #index the PDF using the index_pdf method of the IndexService class

    return {"message": result}