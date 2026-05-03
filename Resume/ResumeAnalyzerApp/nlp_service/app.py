import io
import os
from typing import List
import spacy
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from pydantic import BaseModel
from pdfminer.high_level import extract_text as extract_pdf_text
from docx import Document
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = FastAPI(title="Resume NLP Service")

# Load NLP model
try:
    # We will ensure this is downloaded in the Dockerfile or startup
    nlp = spacy.load("en_core_web_sm")
except:
    import subprocess
    subprocess.run(["python", "-m", "spacy", "download", "en_core_web_sm"])
    nlp = spacy.load("en_core_web_sm")

# A basic list of skills for extraction (this can be expanded or replaced with a more sophisticated model)
SKILL_BANK = [
    "java", "python", "javascript", "spring boot", "react", "node.js", "docker", "kubernetes",
    "aws", "azure", "sql", "nosql", "mongodb", "postgresql", "mysql", "redis", "kafka",
    "microservices", "rest api", "graphql", "devops", "ci/cd", "git", "linux", "agile",
    "scrum", "machine learning", "deep learning", "nlp", "pytorch", "tensorflow", "pandas",
    "numpy", "typescript", "angular", "vue.js", "html", "css", "sass", "hibernate", "jpa"
]

class AnalysisResponse(BaseModel):
    extractedSkills: List[str]
    missingSkills: List[str]
    improvementSuggestions: List[str]
    similarityScore: float

def extract_text(file: UploadFile) -> str:
    content = ""
    filename = file.filename.lower()
    
    file_bytes = file.file.read()
    
    if filename.endswith(".pdf"):
        content = extract_pdf_text(io.BytesIO(file_bytes))
    elif filename.endswith(".docx"):
        doc = Document(io.BytesIO(file_bytes))
        content = "\n".join([para.text for para in doc.paragraphs])
    else:
        content = file_bytes.decode("utf-8")
        
    return content

def get_skills(text: str) -> List[str]:
    text = text.lower()
    found_skills = []
    for skill in SKILL_BANK:
        if skill in text:
            found_skills.append(skill)
    return list(set(found_skills))

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_resume(file: UploadFile = File(...), job_description: str = Form(...)):
    try:
        resume_text = extract_text(file)
        
        resume_skills = get_skills(resume_text)
        job_skills = get_skills(job_description)
        
        missing_skills = [skill for skill in job_skills if skill not in resume_skills]
        
        # Calculate similarity
        vectorizer = TfidfVectorizer()
        tfidf_matrix = vectorizer.fit_transform([resume_text, job_description])
        similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
        
        # Generate suggestions
        suggestions = []
        if missing_skills:
            suggestions.append(f"Consider adding the following skills to your resume: {', '.join(missing_skills)}")
        
        if similarity < 0.5:
            suggestions.append("Your resume could be better aligned with the job description. Try to use more keywords from the job post.")
        
        return AnalysisResponse(
            extractedSkills=resume_skills,
            missingSkills=missing_skills,
            improvementSuggestions=suggestions,
            similarityScore=float(similarity)
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
