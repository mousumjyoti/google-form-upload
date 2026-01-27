import { useState, useEffect } from 'react';
import {
  Upload,
  FileJson,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Plus,
  Send,
  Settings,
  ShieldCheck,
  ChevronRight,
  LogOut,
  Info,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import type { MCQ, GoogleFormConfig } from './types';
import './App.css';

const STEPS = ['Auth', 'Upload', 'Review', 'Finalize'];

function Home() {
  const [currentStep, setCurrentStep] = useState(0);
  const [tokenClient, setTokenClient] = useState<any>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);

  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [formConfig, setFormConfig] = useState<GoogleFormConfig>({
    title: 'New MCQ Quiz',
    description: 'Generated via FormFlow MCQ'
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | 'info', message: string } | null>(null);
  const [formUrl, setFormUrl] = useState<string | null>(null);
  const [pasteData, setPasteData] = useState('');

  // API Config (User should provide these ideally)
  const [clientId, setClientId] = useState(localStorage.getItem('formflow_client_id') || '');

  useEffect(() => {
    if (clientId) localStorage.setItem('formflow_client_id', clientId);
  }, [clientId]);

  // Load Google Identity Services
  useEffect(() => {
    const script = document.createElement('script');
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (clientId) {
        const client = (window as any).google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: 'https://www.googleapis.com/auth/forms.body https://www.googleapis.com/auth/drive.file',
          callback: (response: any) => {
            if (response.error) {
              setStatus({ type: 'error', message: response.error_description || 'Auth failed' });
            } else {
              setAccessToken(response.access_token);
              setCurrentStep(1);
            }
          },
        });
        setTokenClient(client);
      }
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [clientId]);

  const handleCredentialUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        const cid = json.web?.client_id || json.installed?.client_id || json.client_id;
        if (cid) {
          setClientId(cid);
          setStatus({ type: 'success', message: 'Client ID loaded successfully from file!' });
        } else {
          throw new Error('Could not find client_id in the uploaded JSON');
        }
      } catch (err: any) {
        setStatus({ type: 'error', message: `Invalid Credentials File: ${err.message}` });
      }
    };
    reader.readAsText(file);
  };

  const handleLogin = () => {
    if (!clientId) {
      setStatus({ type: 'error', message: 'Please provide a Client ID first.' });
      return;
    }

    if (!tokenClient) {
      try {
        const client = (window as any).google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: 'https://www.googleapis.com/auth/forms.body https://www.googleapis.com/auth/drive.file',
          callback: (response: any) => {
            if (response.error) {
              setStatus({ type: 'error', message: response.error_description || 'Auth failed' });
            } else {
              setAccessToken(response.access_token);
              setCurrentStep(1);
            }
          },
        });
        setTokenClient(client);
        client.requestAccessToken();
      } catch (err) {
        setStatus({ type: 'error', message: 'Authentication initialization failed. Check your Client ID.' });
      }
    } else {
      tokenClient.requestAccessToken();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (!Array.isArray(json)) throw new Error('JSON must be an array of questions');

        const validated = json.map((q: any, index: number) => ({
          id: Math.random().toString(36).substr(2, 9),
          question: q.question || `Question ${index + 1}`,
          options: Array.isArray(q.options) ? q.options : [],
          correctAnswer: q.correctAnswer || '',
          points: q.points || 1
        }));

        setMcqs(prev => [...prev, ...validated]);
        setStatus({ type: 'success', message: `Successfully added ${validated.length} questions. You can add more or click 'Finalize Upload' below.` });
      } catch (err: any) {
        setStatus({ type: 'error', message: `Invalid JSON: ${err.message}` });
      }
    };
    reader.readAsText(file);
  };

  const handlePasteAdd = () => {
    if (!pasteData.trim()) return;
    try {
      const json = JSON.parse(pasteData);
      if (!Array.isArray(json)) throw new Error('JSON must be an array of questions');

      const validated = json.map((q: any, index: number) => ({
        id: Math.random().toString(36).substr(2, 9),
        question: q.question || `Question ${index + 1}`,
        options: Array.isArray(q.options) ? q.options : [],
        correctAnswer: q.correctAnswer || '',
        points: q.points || 1
      }));

      setMcqs(prev => [...prev, ...validated]);
      setPasteData('');
      setStatus({ type: 'success', message: `Successfully added ${validated.length} questions from paste.` });
    } catch (err: any) {
      setStatus({ type: 'error', message: `Invalid JSON format: ${err.message}` });
    }
  };

  const removeMcq = (id: string) => {
    setMcqs(mcqs.filter(m => m.id !== id));
  };

  const updateMcq = (id: string, updates: Partial<MCQ>) => {
    setMcqs(mcqs.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const sanitize = (text: string) => text.replace(/[\r\n]+/g, ' ').trim();

  const createGoogleForm = async () => {
    if (!accessToken) return;
    setIsProcessing(true);
    setStatus({ type: 'info', message: 'Creating form...' });

    try {
      // 1. Create Form
      const createResponse = await fetch('https://forms.googleapis.com/v1/forms', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          info: {
            title: sanitize(formConfig.title),
            documentTitle: sanitize(formConfig.title)
          }
        })
      });

      const formData = await createResponse.json();
      if (!createResponse.ok) throw new Error(formData.error?.message || 'Failed to create form');

      const formId = formData.formId;

      // 2. Add description and convert to Quiz
      setStatus({ type: 'info', message: 'Adding questions...' });

      const requests = [
        // Update form description
        {
          updateFormInfo: {
            info: { description: sanitize(formConfig.description) },
            updateMask: 'description'
          }
        },
        // Update settings to make it a quiz
        {
          updateSettings: {
            settings: { quizSettings: { isQuiz: true } },
            updateMask: 'quizSettings.isQuiz'
          }
        },
        // Add all questions
        ...mcqs.map((mcq, index) => ({
          createItem: {
            item: {
              title: sanitize(mcq.question),
              questionItem: {
                question: {
                  required: true,
                  grading: {
                    pointValue: mcq.points,
                    correctAnswers: {
                      answers: [{ value: sanitize(mcq.correctAnswer) }]
                    }
                  },
                  choiceQuestion: {
                    type: 'RADIO',
                    options: mcq.options.map(opt => ({ value: sanitize(opt) }))
                  }
                }
              }
            },
            location: { index }
          }
        }))
      ];

      const batchResponse = await fetch(`https://forms.googleapis.com/v1/forms/${formId}:batchUpdate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ requests })
      });

      if (!batchResponse.ok) {
        const batchError = await batchResponse.json();
        throw new Error(batchError.error?.message || 'Failed to add questions');
      }

      setFormUrl(`https://docs.google.com/forms/d/${formId}/edit`);
      setStatus({ type: 'success', message: 'Form created successfully!' });
      setCurrentStep(3);
    } catch (err: any) {
      console.error(err);
      setStatus({ type: 'error', message: err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container">
      {/* Help Button */}
      <button
        onClick={() => setShowInfo(true)}
        style={{
          position: 'fixed',
          top: '1.5rem',
          right: '1.5rem',
          background: 'var(--glass)',
          border: '1px solid var(--glass-border)',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--primary)',
          cursor: 'pointer',
          zIndex: 100,
          backdropFilter: 'blur(10px)'
        }}
        title="What is this?"
      >
        <Info size={24} />
      </button>

      {/* Info Modal */}
      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.8)',
              backdropFilter: 'blur(8px)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem'
            }}
            onClick={() => setShowInfo(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card"
              style={{ maxWidth: '600px', width: '100%', position: 'relative' }}
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setShowInfo(false)}
                style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>

              <h2 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>How to get Credentials?</h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <section>
                  <h3 style={{ marginBottom: '0.5rem', color: 'white' }}>Option 1: Upload Credentials JSON</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                    This is the easiest way. Go to your <strong>Google Cloud Console</strong>,
                    download the <strong>OAuth 2.0 Client ID</strong> JSON file, and upload it here.
                    The app will automatically extract everything needed.
                  </p>
                </section>

                <section>
                  <h3 style={{ marginBottom: '0.5rem', color: 'white' }}>Option 2: Manual Client ID</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                    If you don't have the file but have the ID string (e.g., <code>12345-abc.apps.googleusercontent.com</code>),
                    you can paste it directly into the input box.
                  </p>
                </section>

                <div style={{ background: 'rgba(124, 58, 237, 0.1)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid var(--primary)' }}>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                    <strong>Note:</strong> You must add <code>http://localhost:5173</code> to the
                    "Authorized JavaScript origins" in your Google Cloud Console for either option to work.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header style={{ textAlign: 'center', marginBottom: 'clamp(1.5rem, 5vw, 3rem)' }}>
        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          style={{
            fontSize: 'clamp(2rem, 8vw, 3.5rem)',
            fontWeight: 800,
            marginBottom: '0.5rem',
            background: 'linear-gradient(to right, #a78bfa, #f472b6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            lineHeight: 1.2
          }}
        >
          FormFlow MCQ
        </motion.h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 'clamp(0.9rem, 3vw, 1.1rem)' }}>Transform your JSON data into beautiful Google Form Quizzes</p>
      </header>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
        {STEPS.map((step, i) => (
          <div key={step} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              background: i <= currentStep ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 'bold'
            }}>
              {i < currentStep ? <CheckCircle2 size={14} /> : i + 1}
            </div>
            <span style={{ color: i <= currentStep ? 'white' : 'var(--text-muted)', fontWeight: i === currentStep ? '600' : '400' }}>{step}</span>
            {i < STEPS.length - 1 && <ChevronRight size={16} color="var(--text-muted)" />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {status && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`glass-card`}
            style={{
              marginBottom: '2rem',
              padding: '1rem',
              borderLeft: `4px solid ${status.type === 'error' ? 'var(--error)' : status.type === 'success' ? 'var(--success)' : 'var(--primary)'}`,
              display: 'flex',
              alignItems: 'center',
              gap: '1rem'
            }}
          >
            {status.type === 'error' ? <AlertCircle color="var(--error)" /> : <CheckCircle2 color="var(--success)" />}
            <span>{status.message}</span>
            <button onClick={() => setStatus(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>✕</button>
          </motion.div>
        )}

        {currentStep === 0 && (
          <motion.div
            key="step0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="glass-card"
          >
            <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}><ShieldCheck /> Authentication Setup</h2>

            <div className="grid-2-col" style={{ marginBottom: '1.5rem' }}>
              <div className="input-group">
                <label>Option 1: Upload Credentials JSON</label>
                <div
                  style={{
                    border: '2px dashed var(--glass-border)',
                    borderRadius: '1rem',
                    padding: '1.5rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: 'rgba(255,255,255,0.02)'
                  }}
                  onClick={() => document.getElementById('credInput')?.click()}
                >
                  <FileJson size={32} color="var(--primary)" style={{ marginBottom: '0.5rem' }} />
                  <p style={{ fontSize: '0.9rem' }}>Click to upload <code style={{ color: 'var(--primary)' }}>.json</code></p>
                  <input id="credInput" type="file" accept=".json" hidden onChange={handleCredentialUpload} />
                </div>
              </div>

              <div className="input-group">
                <label>Option 2: Manual Client ID</label>
                <input
                  type="text"
                  placeholder="Paste Client ID here"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                />
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  Refer to <code style={{ color: 'var(--primary)' }}>PREREQUISITES.md</code>
                </p>
              </div>
            </div>

            <button className="btn btn-primary" onClick={handleLogin} style={{ width: '100%', justifyContent: 'center' }}>
              Connect with Google <Send size={18} />
            </button>
          </motion.div>
        )}

        {currentStep === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="glass-card"
          >
            <div className="grid-2-col">
              {/* File Upload Column */}
              <div
                style={{
                  border: '2px dashed var(--glass-border)',
                  borderRadius: '1rem',
                  padding: '2rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  background: 'rgba(255,255,255,0.02)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--primary)')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--glass-border)')}
                onClick={() => document.getElementById('fileInput')?.click()}
              >
                <Upload size={48} color="var(--primary)" style={{ marginBottom: '1.5rem' }} />
                <h3>Upload JSON File</h3>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', fontSize: '0.9rem' }}>Combine multiple files by uploading them one by one</p>
                <input
                  id="fileInput"
                  type="file"
                  accept=".json"
                  hidden
                  onChange={handleFileUpload}
                />
              </div>

              {/* Paste JSON Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="input-group" style={{ marginBottom: 0 }}>
                  <label>Or Paste JSON Content</label>
                  <textarea
                    rows={8}
                    placeholder='[{"question": "...", "options": [...], "correctAnswer": "..."}]'
                    value={pasteData}
                    onChange={(e) => setPasteData(e.target.value)}
                    style={{ fontSize: '0.85rem', fontFamily: 'monospace' }}
                  />
                </div>
                <button className="btn" style={{ background: 'rgba(255,255,255,0.05)', width: '100%' }} onClick={handlePasteAdd}>
                  <Plus size={18} /> Add Pasted Content
                </button>
              </div>
            </div>

            <div style={{
              marginTop: '2.5rem',
              paddingTop: '2rem',
              borderTop: '1px solid var(--glass-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              alignItems: 'center'
            }}>
              {mcqs.length > 0 && (
                <div style={{ color: 'var(--success)', fontWeight: '600', marginBottom: '0.5rem' }}>
                  Total Questions Collected: {mcqs.length}
                </div>
              )}

              <div style={{ display: 'flex', gap: '1rem', width: '100%', flexWrap: 'wrap' }}>
                <button
                  className="btn btn-primary"
                  style={{ flex: 2 }}
                  onClick={() => setCurrentStep(2)}
                  disabled={mcqs.length === 0}
                >
                  Finalize & Review Questions <ChevronRight size={18} />
                </button>
                <button className="btn" style={{ flex: 1, background: 'rgba(255,255,255,0.05)' }} onClick={() => setCurrentStep(0)}>
                  <LogOut size={16} /> Logout
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {currentStep === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <h2 style={{ fontSize: 'clamp(1.2rem, 4vw, 1.8rem)' }}>Review MCQs ({mcqs.length})</h2>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  className="btn"
                  style={{ background: 'rgba(255,255,255,0.05)', flex: 1 }}
                  onClick={() => setMcqs([...mcqs, {
                    id: Math.random().toString(36).substr(2, 9),
                    question: 'New Question',
                    options: ['Option 1', 'Option 2'],
                    correctAnswer: 'Option 1',
                    points: 1
                  }])}
                >
                  <Plus size={18} /> Add Question
                </button>
                <button className="btn btn-primary" style={{ flex: 1.5 }} onClick={() => setCurrentStep(3)}>
                  Next: Settings <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {mcqs.map((mcq, idx) => (
                <div key={mcq.id} style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid var(--glass-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <span className="badge badge-success">Question {idx + 1}</span>
                    <button onClick={() => removeMcq(mcq.id)} style={{ color: 'var(--error)', background: 'none', border: 'none', cursor: 'pointer' }}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="input-group">
                    <input
                      value={mcq.question}
                      onChange={(e) => updateMcq(mcq.id, { question: e.target.value })}
                      style={{ fontSize: '1.1rem', fontWeight: 'bold' }}
                    />
                  </div>
                  <div className="review-grid">
                    {mcq.options.map((opt, oIdx) => (
                      <div key={oIdx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <input
                          value={opt}
                          onChange={(e) => {
                            const newOpts = [...mcq.options];
                            newOpts[oIdx] = e.target.value;
                            updateMcq(mcq.id, { options: newOpts });
                          }}
                        />
                        <button
                          onClick={() => updateMcq(mcq.id, { correctAnswer: opt })}
                          style={{
                            padding: '0.5rem',
                            borderRadius: '0.5rem',
                            border: '1px solid var(--glass-border)',
                            background: mcq.correctAnswer === opt ? 'var(--success)' : 'transparent',
                            color: 'white',
                            cursor: 'pointer',
                            flexShrink: 0
                          }}
                        >
                          <CheckCircle2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {currentStep === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass-card"
          >
            {formUrl ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <div style={{ width: '80px', height: '80px', background: 'var(--success)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifySelf: 'center', margin: '0 auto 2rem' }}>
                  <CheckCircle2 size={48} color="white" style={{ margin: 'auto' }} />
                </div>
                <h2 style={{ marginBottom: '1rem' }}>Form Created Successfully!</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Your MCQs have been uploaded to your Google Form.</p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                  <a href={formUrl} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                    Open Google Form
                  </a>
                  <button className="btn" style={{ background: 'rgba(255,255,255,0.05)' }} onClick={() => {
                    setMcqs([]);
                    setCurrentStep(1);
                    setFormUrl(null);
                  }}>
                    Create Another
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Settings /> Form Settings</h2>
                <div className="input-group">
                  <label>Form Title</label>
                  <input
                    value={formConfig.title}
                    onChange={(e) => setFormConfig({ ...formConfig, title: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label>Form Description</label>
                  <textarea
                    rows={4}
                    value={formConfig.description}
                    onChange={(e) => setFormConfig({ ...formConfig, description: e.target.value })}
                  />
                </div>
                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '1rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ color: 'white' }}>Final Summary</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{mcqs.length} Questions will be added as a Quiz</p>
                  </div>
                  <span className="badge badge-success">Ready</span>
                </div>
                <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
                  <button className="btn btn-primary" onClick={createGoogleForm} disabled={isProcessing} style={{ width: '100%' }}>
                    {isProcessing ? 'Creating...' : 'Create & Upload Final Form'} <Send size={18} />
                  </button>
                  <button className="btn" style={{ background: 'rgba(255,255,255,0.05)', width: '100%' }} onClick={() => setCurrentStep(2)}>
                    Back to Review
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <footer style={{ marginTop: '4rem', textAlign: 'center', borderTop: '1px solid var(--glass-border)', padding: '2rem' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>&copy; 2026 FormFlow MCQ - Built with &hearts; for effortless form creation.</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', fontSize: '0.85rem' }}>
          <Link to="/privacy" style={{ color: 'var(--primary)', textDecoration: 'none' }}>Privacy Policy</Link>
          <Link to="/terms" style={{ color: 'var(--primary)', textDecoration: 'none' }}>Terms of Service</Link>
        </div>
      </footer>
    </div>
  );
}

export default Home;
