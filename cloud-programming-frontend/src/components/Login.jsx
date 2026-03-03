import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login } from './../service/api.js';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (!email || !password) {
            setError('Wszystkie pola są wymagane');
            return;
        }

        try {
            setLoading(true);
            const response = await login({ email, password });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('token', data.token);
                navigate('/');
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || errorData.error || 'Logowanie nie powiodło się');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="main-layout-home">
            <div className="left-panel"></div>

            <div className="right-panel">
                <div className="card">
                    <div className="section-header">
                        <h2>Logowanie</h2>
                        <p className="section-subtitle">
                            Zaloguj się, aby zarządzać swoimi zadaniami
                        </p>
                    </div>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-group">
                            <label className="form-label">
                                📧 Adres email
                            </label>
                            <input
                                type="email"
                                className="form-control"
                                placeholder="Wpisz swój email..."
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                🔑 Hasło
                            </label>
                            <input
                                type="password"
                                className="form-control"
                                placeholder="Wpisz swoje hasło..."
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary auth-submit-btn"
                            disabled={loading}
                        >
                            {loading ? 'Logowanie...' : '🔐 Zaloguj się'}
                        </button>

                        <div className="auth-links">
                            <p className="auth-link-text">
                                Nie masz konta?{' '}
                                <Link
                                    to="/register"
                                    className="auth-link"
                                >
                                    Zarejestruj się
                                </Link>
                            </p>
                            <p className="auth-link-text">
                                Nie potwierdziłeś emaila?{' '}
                                <Link
                                    to="/confirm-email"
                                    className="auth-link"
                                >
                                    Potwierdź email
                                </Link>
                            </p>
                        </div>
                    </form>
                </div>

                <div className="card text-center">
                    <h3 className="home-link-title">
                        Wróć do strony głównej
                    </h3>
                    <Link to="/" className="btn btn-secondary">
                        ← Strona główna
                    </Link>
                </div>
            </div>

            <div className="left-panel"></div>
        </div>
    );
};

export default Login;