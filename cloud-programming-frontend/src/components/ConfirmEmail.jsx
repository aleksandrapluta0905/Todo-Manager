import React, {useState} from 'react';
import {Link, useNavigate, useLocation} from 'react-router-dom';
import {confirmEmail} from './../service/api.js';

const ConfirmEmail = () => {
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    React.useEffect(() => {
        if (location.state?.email) {
            setEmail(location.state.email);
        }
    }, [location.state]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (!email || !code) {
            setError('Wszystkie pola są wymagane');
            return;
        }

        if (code.length !== 6) {
            setError('Kod musi mieć 6 znaków');
            return;
        }

        try {
            setLoading(true);
            const response = await confirmEmail({email, code});

            if (response.ok) {
                setSuccess(true);
                setTimeout(() => {
                    navigate('/login');
                }, 3000);
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || errorData.error || 'Potwierdzenie emaila nie powiodło się');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="card content-center">
                <div className="success-container">
                    <div className="success-icon">✅</div>
                    <h2>Email potwierdzony!</h2>
                    <p className="success-message">
                        Twój email został pomyślnie potwierdzony. Za chwilę zostaniesz przekierowany do strony
                        logowania.
                    </p>
                    <Link to="/login" className="btn btn-primary">
                        Przejdź do logowania
                    </Link>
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
                        <h2>Potwierdź swój email</h2>
                        <p className="section-subtitle">
                            Wpisz kod weryfikacyjny wysłany na Twój adres email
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
                                disabled={loading || location.state?.email}
                            />
                            {location.state?.email && (
                                <small className="email-hint">
                                    Email został automatycznie wypełniony z rejestracji
                                </small>
                            )}
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                🔢 Kod weryfikacyjny
                            </label>
                            <input
                                type="text"
                                className="form-control code-input"
                                placeholder="Wpisz 6-cyfrowy kod..."
                                value={code}
                                onChange={(e) => setCode(e.target.value.toUpperCase())}
                                required
                                disabled={loading}
                                maxLength="6"
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary auth-submit-btn"
                            disabled={loading || !email || !code}
                        >
                            {loading ? 'Potwierdzanie...' : '✅ Potwierdź email'}
                        </button>

                    </form>
                </div>

                <div className="card text-center">
                    <div className="help-buttons">
                        <Link to="/login" className="btn btn-secondary">
                            🔐 Logowanie
                        </Link>
                        <Link to="/" className="btn btn-secondary">
                            🏠 Strona główna
                        </Link>
                    </div>
                </div>
            </div>

            <div className="left-panel"></div>
        </div>
    );
};

export default ConfirmEmail;