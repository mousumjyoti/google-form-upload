import { motion } from 'framer-motion';
import { Scale, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const TermsOfService = () => {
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
                    Terms of Service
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
                        <Scale /> Agreement to Terms
                    </h2>
                    <p style={{ color: 'var(--text-main)', lineHeight: '1.6' }}>
                        By using FormFlow MCQ, you agree to these Terms of Service. If you do not agree, please do not use the application.
                    </p>
                </section>

                <section style={{ marginBottom: '2rem' }}>
                    <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>1. Use of the App</h3>
                    <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                        FormFlow MCQ is provided as a tool to facilitate the creation of Google Forms from JSON data. You are responsible for ensuring you have the right to the data you upload and that your use of the app complies with all applicable laws.
                    </p>
                </section>

                <section style={{ marginBottom: '2rem' }}>
                    <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>2. Google Account Responsibility</h3>
                    <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                        You must use your own Google Cloud Console credentials (Client ID) to use this application if you choose to. You are responsible for any activity that occurs under your Google Account and for ensuring your API quotas and usage remain within Google's limits.
                    </p>
                </section>

                <section style={{ marginBottom: '2rem' }}>
                    <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>3. Disclaimer of Warranties</h3>
                    <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                        FormFlow MCQ is provided "as is" and "as available" without any warranties of any kind, whether express or implied. We do not guarantee that the app will always be secure, error-free, or function without disruptions.
                    </p>
                </section>

                <section style={{ marginBottom: '2rem' }}>
                    <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>4. Limitation of Liability</h3>
                    <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                        In no event shall the creators of FormFlow MCQ be liable for any indirect, incidental, special, or consequential damages arising out of or in connection with your use of the application.
                    </p>
                </section>

                <section style={{ marginBottom: '2rem' }}>
                    <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>5. Changes to Terms</h3>
                    <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                        We reserve the right to modify these terms at any time. Your continued use of the app following any changes constitutes acceptance of the new terms.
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

export default TermsOfService;
