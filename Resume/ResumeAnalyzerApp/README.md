# AI-Powered Resume Analyzer

🚀 An AI-powered tool to analyze resumes, extract skills, and compare them with job descriptions.

## Architecture

The project consists of three main services:
1. **Frontend (React/Vite)**: A premium web dashboard for user interaction.
2. **Backend (Java/Spring Boot)**: Handles file uploads and orchestrates the analysis flow.
3. **NLP Service (Python/FastAPI)**: Uses NLP (spaCy) to extract skills and calculate similarity scores.

## Features
- **Modern Dashboard**: Glassmorphic UI with drag-and-drop support.
- **File Parsing**: Upload Resume (PDF, DOCX, TXT).
- **AI Analysis**: Automatic Skill Extraction and Job Description Comparison.
- **Actionable Insights**: Improvement Suggestions and Similarity Scoring.

## Tech Stack
- **Backend**: Java 21, Spring Boot 3.3
- **NLP**: Python 3.11, FastAPI, spaCy, scikit-learn
- **Infrastructure**: Docker, Docker Compose

## Getting Started

### Prerequisites
- Docker
- Docker Compose

### Running the Application
1. Clone the repository.
2. Run the following command in the root directory:
   ```bash
   docker-compose up --build
   ```
3. The backend will be available at `http://localhost:8080`.
4. The NLP service will be available at `http://localhost:8000`.

### API Usage

#### Analyze Resume
**Endpoint**: `POST /api/v1/resume/analyze`  
**Content-Type**: `multipart/form-data`

**Parameters**:
- `file`: The resume file (PDF, DOCX, or TXT).
- `jobDescription`: The text of the job description to compare against.

**Example Response**:
```json
{
  "extractedSkills": ["java", "spring boot", "docker"],
  "missingSkills": ["kubernetes", "aws"],
  "improvementSuggestions": [
    "Consider adding the following skills to your resume: kubernetes, aws"
  ],
  "similarityScore": 0.75
}
```

## Screenshots
*(Add your demo screenshots here)*

## License
MIT
