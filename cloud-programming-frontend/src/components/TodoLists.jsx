import React, {useState, useEffect} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {getTodoLists, createTodoList, exportCsvReport} from './../service/api.js';

const TodoLists = () => {
    const [todoLists, setTodoLists] = useState([]);
    const [newListName, setNewListName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const isLoggedIn = localStorage.getItem('token');

    useEffect(() => {
        if (!isLoggedIn) {
            navigate('/login');
            return;
        }

        fetchTodoLists();
    }, [isLoggedIn, navigate]);

    const fetchTodoLists = async () => {
        try {
            const token = localStorage.getItem('token');
            setLoading(true);
            const response = await getTodoLists(token);
            if (response.ok) {
                const data = await response.json();
                setTodoLists(data);
            } else {
                if (response.status === 401) {
                    handleLogout();
                    return;
                }
                throw new Error('Failed to fetch todo lists');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCsvReport = async () => {
        try {
            const token = localStorage.getItem('token');
            setLoading(true);
            const response = await exportCsvReport();
            if (response.ok) {
                const data = await response.json();
                // setTodoLists(data);
            } else {
                if (response.status === 401) {
                    handleLogout();
                    return;
                }
                throw new Error('Failed to fetch todo lists');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        // localStorage.removeItem('user');
        navigate('/');
    };

    const createTodoListHandler = async (e) => {
        e.preventDefault();
        if (!newListName.trim()) return;

        try {
            const token = localStorage.getItem('token');
            const response = await createTodoList({name: newListName}, token);
            if (response.ok) {
                const newList = await response.json();
                setTodoLists([...todoLists, newList]);
                setNewListName('');
            } else {
                if (response.status === 401) {
                    handleLogout();
                    return;
                }
                throw new Error('Failed to create todo list');
            }
        } catch (err) {
            setError(err.message);
        }
    };

    if (!isLoggedIn) {
        return null;
    }

    if (loading) {
        return (
            <div className="card content-center">
                <h2>Ładowanie...</h2>
            </div>
        );
    }

    if (error) {
        return (
            <div className="card content-center">
                <h2>Błąd</h2>
                <p>{error}</p>
                <div style={{display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1rem'}}>
                    <button onClick={fetchTodoLists} className="btn btn-primary">
                        Spróbuj ponownie
                    </button>
                    <button onClick={handleLogout} className="btn btn-secondary">
                        Wyloguj
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="card">
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem'
                }}>
                    <div className="section-header" style={{textAlign: 'left', marginBottom: 0}}>
                        <h2 style={{marginBottom: '0.3rem'}}>Moje listy zadań</h2>
                        <p style={{color: '#4a7c59', marginBottom: 0}}>
                            Zarządzaj swoimi listami zadań w jednym miejscu
                        </p>
                    </div>

                    <div style={{display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap'}}>
                        <div style={{textAlign: 'right'}}>
                        </div>
                        <div style={{display: 'flex', gap: '0.5rem'}}>
                            <Link to="/" className="btn btn-secondary">
                                🏠 Strona główna
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="btn btn-danger"
                                title="Wyloguj się"
                            >
                                🚪 Wyloguj
                            </button>
                            <button
                                onClick={exportCsvReport}
                                className="btn btn-danger"
                                title="Export CSV"
                            >
                                Export CSV
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="main-layout-home">
                <div className="left-panel">
                    <div className="card">
                        <h3 style={{fontSize: '1.2rem', marginBottom: '1.2rem', textAlign: 'center'}}>➕ Utwórz nową
                            listę</h3>
                        <form onSubmit={createTodoListHandler}>
                            <div className="form-group">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Wpisz nazwę nowej listy..."
                                    value={newListName}
                                    onChange={(e) => setNewListName(e.target.value)}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn btn-primary"
                                    style={{width: '100%', padding: '0.8rem'}}>
                                ➕ Utwórz listę
                            </button>
                        </form>
                    </div>
                </div>

                <div className="right-panel">

                    {todoLists.length === 0 ? (
                            <div className="card empty-state content-center">
                                <h3>Brak list zadań</h3>
                            </div>
                        ) :
                        (
                            <div className="todo-lists-grid">
                                {todoLists.map(list => (
                                    <div key={list.id} className="todo-list-card">
                                        <h3>{list.name}</h3>
                                        <div className="todo-list-actions">
                                            <Link to={`/list/${list.id}`}>
                                                <button className="btn btn-primary">
                                                    📂 Otwórz
                                                </button>
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                </div>
            </div>
        </div>
    );
};

export default TodoLists;