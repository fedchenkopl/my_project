import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './ServicesPage.css';

export default function LoginPage() {
    const { login } = useAuth();
    const [form, setForm] = useState({ login: '', password: '' });
    const [error, setError] = useState('');

    async function handleLogin(e: FormEvent) {
        e.preventDefault();
        setError('');
        try {
            await login(form.login, form.password);
        } catch (err: any) {
            setError(err.message);
        }
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1 className="auth-title">Вход в систему</h1>
                <form onSubmit={handleLogin} className="auth-form">
                    {/* Обновлен плейсхолдер */}
                    <input 
                        className="auth-input" 
                        placeholder="Логин, Email или Телефон" 
                        value={form.login} 
                        onChange={e => setForm({...form, login: e.target.value})} 
                        required 
                    />
                    <input 
                        className="auth-input" 
                        type="password" 
                        placeholder="Пароль" 
                        value={form.password} 
                        onChange={e => setForm({...form, password: e.target.value})} 
                        required 
                    />
                    <button type="submit" className="auth-btn">Войти</button>
                </form>
                {error && <p className="auth-error">{error}</p>}
                <div className="auth-links">
                    Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
                </div>
                <Link to="/" className="back-home">Вернуться на главную</Link>
            </div>
        </div>
    );
}