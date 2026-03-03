import React, {useState, useEffect} from 'react';
import {useParams, Link, useNavigate} from 'react-router-dom';
import {
    getTodoListById,
    getItemsByListId,
    createTodoItem,
    updateTodoItem,
    uploadImage,
    getImage
} from './../service/api.js';

const TodoItems = () => {
    const {listId} = useParams();
    const [todoList, setTodoList] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const [newItemTitle, setNewItemTitle] = useState('');
    const [newItemDescription, setNewItemDescription] = useState('');
    const [newItemImage, setNewItemImage] = useState(null);

    const isLoggedIn = localStorage.getItem('token');

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    useEffect(() => {
        if (!isLoggedIn) {
            navigate('/login');
            return;
        }

        fetchTodoListAndItems();
    }, [listId, isLoggedIn, navigate]);

    const fetchTodoListAndItems = async () => {
        try {
            setLoading(true);
            const [listResponse, itemsResponse] = await Promise.all([
                getTodoListById(listId),
                getItemsByListId(listId)
            ]);

            if (listResponse.ok && itemsResponse.ok) {
                const listData = await listResponse.json();
                const itemsData = await itemsResponse.json();

                const itemsWithImageUrls = await Promise.all(
                    itemsData.map(async (item) => {
                        if (item.fileName) {
                            try {
                                const imageResponse = await getImage(item.fileName);
                                if (imageResponse.ok) {
                                    const blob = await imageResponse.blob();
                                    item.imageUrl = URL.createObjectURL(blob);
                                }
                            } catch (error) {
                                console.error('Error loading image:', error);
                            }
                        }
                        return item;
                    })
                );

                setTodoList(listData);
                setItems(itemsWithImageUrls);
            } else {
                if (listResponse.status === 401 || itemsResponse.status === 401) {
                    handleLogout();
                    return;
                }
                throw new Error('Failed to fetch data');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchItemImage = async (item) => {
        if (item.fileName) {
            try {
                const imageResponse = await getImage(item.fileName);
                if (imageResponse.ok) {
                    const blob = await imageResponse.blob();
                    return URL.createObjectURL(blob);
                }
            } catch (error) {
                console.error('Error loading image:', error);
            }
        }
        return null;
    };

    const createTodoItemHandler = async (e) => {
        e.preventDefault();
        if (!newItemTitle.trim()) return;

        try {
            const token = localStorage.getItem('token');
            const todoItemData = {
                title: newItemTitle,
                description: newItemDescription
            };

            const response = await createTodoItem(listId, todoItemData, token);
            if (response.ok) {
                const newItem = await response.json();

                if (newItemImage) {
                    try {
                        const uploadResponse = await uploadImage(newItem.id, newItemImage);
                        if (uploadResponse.ok) {
                            const fileName = await uploadResponse.text();
                            newItem.fileName = fileName;

                            const imageUrl = await fetchItemImage(newItem);
                            if (imageUrl) {
                                newItem.imageUrl = imageUrl;
                            }
                        }
                    } catch (uploadError) {
                        console.error('Error uploading image:', uploadError);
                    }
                }

                setItems([...items, newItem]);
                resetForm();
            } else {
                if (response.status === 401) {
                    handleLogout();
                    return;
                }
                throw new Error('Failed to create todo item');
            }
        } catch (err) {
            setError(err.message);
        }
    };

    const resetForm = () => {
        setNewItemTitle('');
        setNewItemDescription('');
        setNewItemImage(null);
        const fileInput = document.getElementById('imageInput');
        if (fileInput) {
            fileInput.value = '';
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const allowedExtensions = ['.jpg', '.jpeg', '.png'];
            const fileExtension = '.' + file.name.split('.').pop().toLowerCase();

            if (!allowedExtensions.includes(fileExtension)) {
                setError('Dozwolone są tylko pliki JPG, JPEG i PNG');
                e.target.value = '';
                return;
            }

            setNewItemImage(file);
            setError(null);
        }
    };

    const toggleCompletion = async (itemId) => {
        try {
            const item = items.find(item => item.id === itemId);
            const updates = {
                completed: !item.completed
            };

            const response = await updateTodoItem(itemId, updates);
            if (response.ok) {
                const updatedItem = await response.json();

                const imageUrl = await fetchItemImage(updatedItem);
                if (imageUrl) {
                    updatedItem.imageUrl = imageUrl;
                }

                setItems(items.map(item =>
                    item.id === itemId ? updatedItem : item
                ));
            } else {
                if (response.status === 401) {
                    handleLogout();
                    return;
                }
                throw new Error('Failed to update todo item');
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
                <div className="error-actions">
                    <button onClick={fetchTodoListAndItems} className="btn btn-primary">
                        Spróbuj ponownie
                    </button>
                    <button onClick={handleLogout} className="btn btn-secondary">
                        Wyloguj
                    </button>
                </div>
            </div>
        );
    }

    if (!todoList) {
        return (
            <div className="card empty-state content-center">
                <h3>Lista nie znaleziona</h3>
                <p>Wygląda na to, że ta lista nie istnieje.</p>
                <div className="not-found-actions">
                    <Link to="/dashboard" className="btn btn-primary">
                        ← Powrót do list
                    </Link>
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
                <div className="todo-header">
                    <div className="todo-header-info">
                        <h2 className="todo-list-title">{todoList.name}</h2>
                        <p className="todo-list-subtitle">
                            Zarządzaj zadaniami na tej liście
                        </p>
                    </div>

                    <div className="todo-header-actions">
                        <div className="action-buttons">
                            <Link to="/dashboard" className="btn btn-primary">
                                ← Powrót do list
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="btn btn-danger"
                                title="Wyloguj się"
                            >
                                🚪 Wyloguj
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="main-layout">
                <div className="left-panel">
                    <div className="card">
                        <h3 className="add-item-title">➕ Dodaj nowe zadanie</h3>
                        <form onSubmit={createTodoItemHandler}>
                            <div className="form-group">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Wpisz tytuł zadania..."
                                    value={newItemTitle}
                                    onChange={(e) => setNewItemTitle(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <textarea
                                    className="form-control"
                                    placeholder="Dodaj opis (opcjonalnie)..."
                                    value={newItemDescription}
                                    onChange={(e) => setNewItemDescription(e.target.value)}
                                    rows="3"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    🖼️ Dodaj obrazek (opcjonalnie)
                                </label>
                                <input
                                    id="imageInput"
                                    type="file"
                                    className="form-control"
                                    accept=".jpg,.jpeg,.png"
                                    onChange={handleImageChange}
                                />
                                <small className="file-hint">
                                    Dozwolone formaty: JPG, PNG, JPEG
                                </small>
                                {newItemImage && (
                                    <div className="file-selected">
                                        📎 Wybrany plik: {newItemImage.name}
                                    </div>
                                )}
                            </div>
                            <button type="submit" className="btn btn-primary add-item-btn">
                                ➕ Dodaj zadanie
                            </button>
                        </form>
                    </div>
                </div>

                <div className="right-panel">

                    {items.length === 0 ? (
                        <div className="card empty-state content-center">
                            <h3>Brak zadań</h3>
                            <p>Dodaj pierwsze zadanie do tej listy!</p>
                        </div>
                    ) : (
                        <div className="todo-items-grid">
                            {items.map(item => (
                                <div
                                    key={item.id}
                                    className={`todo-item-card ${item.completed ? 'completed' : ''}`}
                                >
                                    <>
                                        <div className="todo-content">
                                            <div className="todo-title-row">
                                                <h4>{item.title}</h4>
                                            </div>
                                            {item.description && <p>{item.description}</p>}

                                            {item.imageUrl && (
                                                <div className="image-preview">
                                                    <img
                                                        src={item.imageUrl}
                                                        alt="Załączony obrazek"
                                                        className="todo-image"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                        }}
                                                    />
                                                </div>
                                            )}

                                        </div>
                                        <div className="todo-actions">

                                            <button
                                                onClick={() => toggleCompletion(item.id)}
                                                className={`btn ${item.completed ? 'btn-success' : ''}`}
                                                title={item.completed ? "Oznacz jako nieukończone" : "Oznacz jako ukończone"}
                                            >
                                                {item.completed ? '✓' : '○'}
                                            </button>
                                        </div>
                                    </>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TodoItems;