import { motion } from 'framer-motion';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const PrivacyPolicy = () => {
    return (
        <div className="container">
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
                    Privacy Policy
                </motion.h1>
            </header>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card"
                style={{ maxWidth: '800px', margin: '0 auto' }}
            >
                <Link to="/" className="btn" style={{ display: 'inline-flex', gap: '0.5rem', marginBottom: '2rem', background: 'rgba(255,255,255,0.05)' }}>
                    <ArrowLeft size={18} /> Back to Home
                </Link>

                <section style={{ marginBottom: '2rem' }}>
                    <h2 style={{ color: 'var(--primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ShieldCheck /> Our Commitment
                    </h2>
                    <p style={{ color: 'var(--text-main)', lineHeight: '1.6' }}>
                        At FormFlow MCQ, we prioritize your privacy. This application is designed to be a "client-side" tool, meaning your sensitive data is processed in your browser and not on our servers.
                    </p>
                </section>

                <section style={{ marginBottom: '2rem' }}>
                    <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>1. Data Collection</h3>
                    <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                        We do not collect, store, or share any personal information, MCQ data, or Google account credentials on any external databases or servers. All data you upload or paste remains within your browser's session.
                    </p>
                </section>

                <section style={{ marginBottom: '2rem' }}>
                    <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>2. Google API Usage</h3>
                    <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                        FormFlow MCQ uses Google OAuth 2.0 to interact with the Google Forms API. We only request the minimum permissions necessary:
                    </p>
                    <ul style={{ color: 'var(--text-muted)', paddingLeft: '1.5rem', marginTop: '1rem', lineHeight: '1.8' }}>
                        <li><code>https://www.googleapis.com/auth/forms.body</code>: To create and update your Google Forms.</li>
                        <li><code>https://www.googleapis.com/auth/drive.file</code>: To save the newly created form to your Google Drive.</li>
                    </ul>
                </section>

                <section style={{ marginBottom: '2rem' }}>
                    <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>3. Local Storage</h3>
                    <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                        We use your browser's <code>localStorage</code> to save your <strong>Client ID</strong>. This is done solely for your convenience so you don't have to re-enter it every time you visit the app. You can clear this at any time by clearing your browser data or logging out.
                    </p>
                </section>

                <section style={{ marginBottom: '2rem' }}>
                    <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>4. Third-Party Services</h3>
                    <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                        This application interacts directly with Google APIs. Your use of those services is governed by Google's own Privacy Policy.
                    </p>
                </section>

                <footer style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '2rem', marginTop: '2rem', textAlign: 'center' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        Last Updated: January 2026
                    </p>
                </footer>
            </motion.div>
        </div>
    );
};

export default PrivacyPolicy;
