import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Lock, User, ArrowRight, Eye, EyeOff } from 'lucide-react';
import './Login.css';

export default function Login({ onLogin }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!email || !password) {
            setError('Please fill in all fields');
            return;
        }

        setLoading(true);

        // Simulate auth delay
        await new Promise(r => setTimeout(r, 800));

        // For demo: accept any credentials
        onLogin({ email, name: email.split('@')[0] });
        setLoading(false);
        navigate('/');
    };

    return (
        <div className="login-page">
            {/* Animated background particles */}
            <div className="login-bg">
                <div className="orbit-ring ring-1"></div>
                <div className="orbit-ring ring-2"></div>
                <div className="orbit-ring ring-3"></div>
                <div className="star star-1"></div>
                <div className="star star-2"></div>
                <div className="star star-3"></div>
                <div className="star star-4"></div>
                <div className="star star-5"></div>
                <div className="star star-6"></div>
                <div className="star star-7"></div>
                <div className="star star-8"></div>
            </div>

            <div className="login-container animate-fade-in">
                {/* Brand header */}
                <div className="login-brand">
                    <div className="brand-logo-ring">
                        <Activity size={32} />
                    </div>
                    <h1 className="login-title">AnomalyOrbit</h1>
                    <p className="login-subtitle">Orbital Anomaly Detection System</p>
                </div>

                {/* Login card */}
                <form className="login-card glass-panel" onSubmit={handleSubmit}>
                    <h2 className="login-card-title">Mission Control Access</h2>
                    <p className="login-card-desc">Enter your credentials to access the orbital monitoring dashboard.</p>

                    {error && (
                        <div className="login-error">
                            {error}
                        </div>
                    )}

                    <div className="input-group">
                        <label className="input-label">
                            <User size={14} />
                            Operator ID
                        </label>
                        <div className="input-wrapper">
                            <input
                                type="email"
                                placeholder="operator@spacetrack.org"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="login-input"
                                autoComplete="email"
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">
                            <Lock size={14} />
                            Access Key
                        </label>
                        <div className="input-wrapper">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                placeholder="••••••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="login-input"
                                autoComplete="current-password"
                            />
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className={`login-button ${loading ? 'loading' : ''}`}
                        disabled={loading}
                    >
                        {loading ? (
                            <span className="spinner"></span>
                        ) : (
                            <>
                                Initialize Session
                                <ArrowRight size={18} />
                            </>
                        )}
                    </button>

                    <div className="login-footer">
                        <span className="text-muted text-xs">CLASSIFICATION: UNCLASSIFIED // FOR DEMO USE ONLY</span>
                    </div>
                </form>

                <p className="login-hint text-muted text-xs">
                    Demo mode — enter any email and password to proceed
                </p>
            </div>
        </div>
    );
}
