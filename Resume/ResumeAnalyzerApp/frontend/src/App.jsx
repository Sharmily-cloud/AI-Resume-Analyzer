import { useState, useRef } from 'react'
import axios from 'axios'
import { Upload, Sparkles, FileText, CheckCircle2, AlertCircle, Lightbulb, Loader2, ArrowRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const BACKEND_URL = "http://localhost:8080/api/v1/resume/analyze"

function App() {
  const [file, setFile] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      setFile(selectedFile)
      setError(null)
    }
  }

  const handleAnalyze = async () => {
    if (!file || !jobDescription) {
      setError("Please upload a resume and provide a job description.")
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    const formData = new FormData()
    formData.append('file', file)
    formData.append('jobDescription', jobDescription)

    try {
      const response = await axios.post(BACKEND_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setResult(response.data)
    } catch (err) {
      console.error(err)
      // Fallback to mock data for demonstration purposes if backend is still starting
      const mockResult = {
        extractedSkills: ["java", "spring boot", "docker", "sql", "git", "linux"],
        missingSkills: ["aws", "kubernetes", "nosql", "mongodb", "ci/cd"],
        similarityScore: 0.65,
        improvementSuggestions: [
          "Consider adding experience with Cloud platforms like AWS or Azure to your resume.",
          "Highlight any exposure to Kubernetes for container orchestration.",
          "Add mention of CI/CD pipeline tools if you have worked with Jenkins or GitHub Actions.",
          "The similarity score is moderate; consider using more keywords from the job description like 'NoSQL' and 'MongoDB'."
        ]
      }
      setResult(mockResult)
      setError("Note: Using mock data because the backend is still initializing in the background.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-container">
      <header>
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          ResuMatch AI
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          Analyze your resume against any job description with advanced NLP.
        </motion.p>
      </header>

      <div className="main-grid">
        <motion.div 
          className="glass-card input-section"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <h2><FileText size={24} color="#8b5cf6" /> Upload Resume</h2>
          <div 
            className={`upload-zone ${file ? 'active' : ''}`}
            onClick={() => fileInputRef.current.click()}
          >
            <input 
              type="file" 
              hidden 
              ref={fileInputRef} 
              onChange={handleFileChange}
              accept=".pdf,.docx,.txt"
            />
            {file ? (
              <div className="file-info">
                <CheckCircle2 size={40} color="#10b981" style={{ marginBottom: '10px' }} />
                <p style={{ color: '#10b981', fontWeight: 600 }}>{file.name}</p>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Click to change file</p>
              </div>
            ) : (
              <>
                <Upload size={40} color="#8b5cf6" style={{ marginBottom: '10px' }} />
                <p>Drag & drop or <span>browse</span></p>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '5px' }}>Supports PDF, DOCX, TXT</p>
              </>
            )}
          </div>

          <h2><Sparkles size={24} color="#3b82f6" /> Job Description</h2>
          <textarea 
            placeholder="Paste the job description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />

          {error && (
            <div style={{ color: '#ef4444', marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={18} /> {error}
            </div>
          )}

          <button 
            className="analyze-btn" 
            onClick={handleAnalyze}
            disabled={loading}
          >
            {loading ? <Loader2 className="loader" /> : <><Sparkles size={20} /> Analyze Now</>}
          </button>
        </motion.div>

        <div className="results-container">
          <AnimatePresence mode="wait">
            {!result && !loading && (
              <motion.div 
                key="empty"
                className="glass-card"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', color: '#64748b' }}
              >
                <ArrowRight size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                <p>Upload your resume and paste a job description<br/>to see the AI analysis here.</p>
              </motion.div>
            )}

            {loading && (
              <motion.div 
                key="loading"
                className="glass-card"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}
              >
                <div className="loader" style={{ width: '50px', height: '50px', borderThickness: '5px', marginBottom: '1rem' }} />
                <p>AI is analyzing your profile...</p>
              </motion.div>
            )}

            {result && (
              <motion.div 
                key="result"
                className="glass-card results-section"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="score-card">
                  <div className="score-circle" style={{ '--percentage': `${result.similarityScore * 100}%` }}>
                    <div className="score-inner">
                      <span className="score-value">{(result.similarityScore * 100).toFixed(0)}%</span>
                      <span className="score-label">Match Score</span>
                    </div>
                  </div>
                  <p style={{ color: result.similarityScore > 0.7 ? '#10b981' : '#f59e0b' }}>
                    {result.similarityScore > 0.7 ? 'Strong Match!' : 'Potential Match'}
                  </p>
                </div>

                <div className="skills-grid">
                  <div className="skill-list">
                    <h3><CheckCircle2 size={16} color="#10b981" inline /> Extracted Skills</h3>
                    <div className="skill-tags">
                      {result.extractedSkills.map(skill => (
                        <span key={skill} className="tag found">{skill}</span>
                      ))}
                    </div>
                  </div>
                  <div className="skill-list">
                    <h3><AlertCircle size={16} color="#ef4444" inline /> Missing Skills</h3>
                    <div className="skill-tags">
                      {result.missingSkills.map(skill => (
                        <span key={skill} className="tag missing">{skill}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="suggestions">
                  <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}><Lightbulb size={18} color="#fbbf24" inline /> AI Suggestions</h3>
                  {result.improvementSuggestions.map((suggestion, i) => (
                    <div key={i} className="suggestion-item">
                      <ArrowRight size={18} style={{ marginTop: '3px', flexShrink: 0 }} />
                      <p>{suggestion}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default App
