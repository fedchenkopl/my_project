import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { addUser } from '../api';
import './ServicesPage.css';

export default function RegisterPage() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ 
        login: '', 
        password: '', 
        confirmPassword: '',
        name: '', 
        surname: '', 
        roomNumber: '',
        contact: ''
    });
    const [error, setError] = useState('');

    async function handleRegister(e: FormEvent) {
        e.preventDefault();
        setError('');

        if (form.password.length < 6) {
            return setError('Пароль должен содержать минимум 6 символов');
        }

        if (form.password !== form.confirmPassword) {
            return setError('Пароли не совпадают');
        }

        try {
            await addUser({
                login: form.login,
                password: form.password,
                name: form.name,
                surname: form.surname,
                roomNumber: form.roomNumber ? Number(form.roomNumber) : null,
                contact: form.contact
            });
            alert('Регистрация успешна! Теперь войдите.');
            navigate('/login');
        } catch (err: any) {
            setError(err.message || 'Ошибка регистрации');
        }
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1 className="auth-title">Регистрация</h1>
                <form onSubmit={handleRegister} className="auth-form">
                    <input className="auth-input" placeholder="Логин" value={form.login} onChange={e => setForm({...form, login: e.target.value})} required />
                    <input className="auth-input" type="password" placeholder="Пароль" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
                    <input className="auth-input" type="password" placeholder="Повторите пароль" value={form.confirmPassword} onChange={e => setForm({...form, confirmPassword: e.target.value})} required />
                    <input className="auth-input" placeholder="Имя" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                    <input className="auth-input" placeholder="Фамилия" value={form.surname} onChange={e => setForm({...form, surname: e.target.value})} required />
                    <input className="auth-input" type="number" placeholder="Номер комнаты (необязательно)" value={form.roomNumber} onChange={e => setForm({...form, roomNumber: e.target.value})} />
                    
                    <input className="auth-input" placeholder="Телефон или Email" value={form.contact} onChange={e => setForm({...form, contact: e.target.value})} required />
                    
                    <button type="submit" className="auth-btn">Зарегистрироваться</button>
                </form>
                
                {error && <p className="auth-error">{error}</p>}
                
                <div className="auth-links">
                    Уже есть аккаунт? <Link to="/login">Войти</Link>
                </div>
                <Link to="/" className="back-home">Вернуться на главную</Link>
            </div>
        </div>
    );
}