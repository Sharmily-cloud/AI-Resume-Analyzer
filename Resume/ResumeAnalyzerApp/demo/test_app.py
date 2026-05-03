import requests
import json
import os

# Configuration
BACKEND_URL = "http://localhost:8080/api/v1/resume/analyze"
RESUME_PATH = "sample_resume.txt"
JD_PATH = "job_description.txt"

def run_demo():
    print("🚀 Starting AI Resume Analyzer Demo...")
    
    if not os.path.exists(RESUME_PATH) or not os.path.exists(JD_PATH):
        print("❌ Error: Sample files not found. Please run this script in the demo folder.")
        return

    # Read Job Description
    with open(JD_PATH, 'r') as f:
        job_description = f.read()

    # Prepare the request
    print(f"📄 Reading resume: {RESUME_PATH}")
    print(f"💼 Reading job description: {JD_PATH}")
    
    files = {
        'file': open(RESUME_PATH, 'rb')
    }
    data = {
        'jobDescription': job_description
    }

    try:
        print("📡 Sending request to backend...")
        response = requests.post(BACKEND_URL, files=files, data=data)
        
        if response.status_code == 200:
            result = response.json()
            print("\n✅ Analysis Complete!\n")
            print("-" * 30)
            print(f"📊 Similarity Score: {result.get('similarityScore', 0):.2f}")
            print("-" * 30)
            
            print("\n🔍 Extracted Skills:")
            for skill in result.get('extractedSkills', []):
                print(f"  - {skill}")
                
            print("\n❌ Missing Skills:")
            for skill in result.get('missingSkills', []):
                print(f"  - {skill}")
                
            print("\n💡 Improvement Suggestions:")
            for suggestion in result.get('improvementSuggestions', []):
                print(f"  - {suggestion}")
            print("-" * 30)
            
        else:
            print(f"❌ Error: Backend returned status code {response.status_code}")
            print(response.text)
            
    except requests.exceptions.ConnectionError:
        print("❌ Error: Could not connect to the backend. Make sure the app is running via docker-compose.")
    except Exception as e:
        print(f"❌ An unexpected error occurred: {e}")

if __name__ == "__main__":
    run_demo()
