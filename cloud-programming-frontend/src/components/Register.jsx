import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from './../service/api.js';

const Register = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [passwordErrors, setPasswordErrors] = useState([]);
    const navigate = useNavigate();

    const validatePassword = (password) => {
        const errors = [];

        if (password.length < 8) {
            errors.push('Hasło musi mieć co najmniej 8 znaków');
        }

        if (!/(?=.*[a-z])/.test(password)) {
            errors.push('Hasło musi zawierać co najmniej jedną małą literę');
        }

        if (!/(?=.*[A-Z])/.test(password)) {
            errors.push('Hasło musi zawierać co najmniej jedną dużą literę');
        }

        if (!/(?=.*\d)/.test(password)) {
            errors.push('Hasło musi zawierać co najmniej jedną cyfrę');
        }

        if (!/(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])/.test(password)) {
            errors.push('Hasło musi zawierać co najmniej jeden symbol specjalny');
        }

        return errors;
    };

    const handlePasswordChange = (e) => {
        const newPassword = e.target.value;
        setPassword(newPassword);

        if (newPassword.length > 0) {
            const errors = validatePassword(newPassword);
            setPasswordErrors(errors);
        } else {
            setPasswordErrors([]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (!email || !password) {
            setError('Wszystkie pola są wymagane');
            return;
        }

        const passwordValidationErrors = validatePassword(password);
        if (passwordValidationErrors.length > 0) {
            setError('Hasło nie spełnia wymagań bezpieczeństwa');
            setPasswordErrors(passwordValidationErrors);
            return;
        }

        try {
            setLoading(true);
            const response = await register({ email, password });

            if (response.ok) {
                setSuccess(true);
                setTimeout(() => {
                    navigate('/confirm-email', { state: { email } });
                }, 2000);
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || errorData.error || 'Rejestracja nie powiodła się');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getPasswordRequirementStatus = () => {
        const requirements = [
            {
                text: 'Co najmniej 8 znaków',
                met: password.length >= 8
            },
            {
                text: 'Co najmniej jedna mała litera',
                met: /(?=.*[a-z])/.test(password)
            },
            {
                text: 'Co najmniej jedna duża litera',
                met: /(?=.*[A-Z])/.test(password)
            },
            {
                text: 'Co najmniej jedna cyfra',
                met: /(?=.*\d)/.test(password)
            },
            {
                text: 'Co najmniej jeden symbol specjalny',
                met: /(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])/.test(password)
            }
        ];

        return requirements;
    };

    const isPasswordValid = passwordErrors.length === 0 && password.length > 0;

    if (success) {
        return (
            <div className="card content-center">
                <div className="success-container">
                    <div className="success-icon">✅</div>
                    <h2>Rejestracja udana!</h2>
                    <p className="success-message">
                        Twoje konto zostało utworzone. Za chwilę zostaniesz przekierowany do strony potwierdzenia emaila.
                    </p>
                    <div className="success-actions">
                        <Link to="/confirm-email" state={{ email }} className="btn btn-primary">
                            Przejdź do potwierdzenia
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="main-layout-home">
            <div className="left-panel"></div>

            <div className="right-panel">
                <div className="card">
                    <div className="section-header">
                        <h2>Rejestracja</h2>
                        <p className="section-subtitle">
                            Utwórz nowe konto, aby zarządzać swoimi zadaniami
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
                                onChange={handlePasswordChange}
                                required
                                disabled={loading}
                            />

                            {password.length > 0 && (
                                <div className="password-requirements">
                                    <small className="requirements-title">
                                        Wymagania dotyczące hasła:
                                    </small>
                                    {getPasswordRequirementStatus().map((requirement, index) => (
                                        <div
                                            key={index}
                                            className="requirement-item"
                                        >
                                            <span className={`requirement-icon ${requirement.met ? 'met' : 'not-met'}`}>
                                                {requirement.met ? '✓' : '✗'}
                                            </span>
                                            <span className={`requirement-text ${requirement.met ? 'met' : 'not-met'}`}>
                                                {requirement.text}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            className={`btn btn-primary auth-submit-btn ${!isPasswordValid ? 'disabled' : ''}`}
                            disabled={loading || !isPasswordValid}
                        >
                            {loading ? 'Rejestrowanie...' : '📝 Zarejestruj się'}
                        </button>

                        <div className="auth-links">
                            <p className="auth-link-text">
                                Masz już konto?{' '}
                                <Link
                                    to="/login"
                                    className="auth-link"
                                >
                                    Zaloguj się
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

export default Register;