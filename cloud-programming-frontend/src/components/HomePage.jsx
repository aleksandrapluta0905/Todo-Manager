import React from 'react';
import { Link } from 'react-router-dom';

const HomePage = () => {
    const isLoggedIn = localStorage.getItem('token');

    const features = [
        {
            icon: '📝',
            title: 'Twórz listy zadań',
            description: 'Organizuj swoje zadania w przejrzystych listach'
        },
        {
            icon: '🖼️',
            title: 'Dodawaj załączniki',
            description: 'Dołączaj obrazki do swoich zadań'
        },
        {
            icon: '✅',
            title: 'Śledź postępy',
            description: 'Oznaczaj ukończone zadania i monitoruj swoje osiągnięcia'
        }
    ];

    return (
        <div>
            <div className="card hero-section">
                <div className="hero-content">
                    <div className="hero-text">
                        <h1 className="hero-title">
                            Organizuj swoje życie z Todo App
                        </h1>
                        <p className="hero-description">
                            Prosta i intuicyjna aplikacja do zarządzania zadaniami.
                            Twórz listy, ustawiaj przypomnienia i śledź swoje postępy
                            w jednym miejscu.
                        </p>
                        <div className="hero-actions">
                            {isLoggedIn ? (
                                <Link to="/dashboard" className="btn btn-primary btn-large">
                                    🚀 Przejdź do Dashboard
                                </Link>
                            ) : (
                                <div className="auth-buttons">
                                    <Link to="/register" className="btn btn-primary btn-large">
                                        📝 Zacznij teraz
                                    </Link>
                                    <Link to="/login" className="btn btn-secondary btn-large">
                                        🔐 Zaloguj się
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="hero-image">
                        <div className="hero-image-card">
                            <div className="hero-icon">📋</div>
                            <h3 className="hero-image-title">Todo App</h3>
                            <p className="hero-image-subtitle">Twoje zadania pod kontrolą</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card features-section">
                <div className="section-header">
                    <h2>Dlaczego warto używać Todo App?</h2>
                    <p className="section-subtitle">
                        Odkryj wszystkie funkcje, które pomogą Ci w organizacji dnia
                    </p>
                </div>

                <div className="features-grid">
                    {features.map((feature, index) => (
                        <div key={index} className="feature-card">
                            <div className="feature-icon">
                                {feature.icon}
                            </div>
                            <h3 className="feature-title">{feature.title}</h3>
                            <p className="feature-description">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default HomePage;