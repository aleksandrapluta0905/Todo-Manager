import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import TodoLists from './components/TodoLists';
import TodoItems from './components/TodoItems';
import './App.css';
import Register from "./components/Register.jsx";
import Login from "./components/Login.jsx";
import ConfirmEmail from "./components/ConfirmEmail.jsx";
import HomePage from "./components/HomePage.jsx";

function App() {
    return (
        <Router>
            <div className="App">
                <div className="header">
                    <div className="container">
                        <h1>Todo App</h1>
                        <p>Zarządzaj swoimi listami zadań</p>
                    </div>
                </div>

                <div className="container">
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/dashboard" element={<TodoLists />} />
                        <Route path="/list/:listId" element={<TodoItems />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/confirm-email" element={<ConfirmEmail />} />
                    </Routes>
                </div>
            </div>
        </Router>
    );
}

export default App;