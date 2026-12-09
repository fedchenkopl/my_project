import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { editUserById } from '../api';
import { useAuth } from '../context/AuthContext';
import './ServicesPage.css';

export default function ProfilePage() {
    const navigate = useNavigate();
    const { user, updateUser } = useAuth(); // КОНТЕКСТ
    const currentUser = user;

    const [form, setForm] = useState({
        name: currentUser?.name || '',
        surname: currentUser?.surname || '',
        roomNumber: currentUser?.roomNumber || ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    if (!currentUser) return null;

    async function handleUpdate(e: FormEvent) {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            const updatedUser = await editUserById(currentUser!.id, {
                login: currentUser!.login,
                role: currentUser!.role,
                name: form.name,
                surname: form.surname,
                roomNumber: form.roomNumber ? Number(form.roomNumber) : null
            });
            
            updateUser(updatedUser); // ОБНОВЛЯЕМ ДАННЫЕ В КОНТЕКСТЕ БЕЗ ПЕРЕЗАГРУЗКИ!
            setSuccess('Профиль успешно обновлен!');
            
        } catch (err: any) {
            setError(err.message || 'Ошибка при обновлении');
        }
    }

    return (
        <div className="auth-container">
            <div className="auth-card" style={{ maxWidth: '500px' }}>
                <Link to={currentUser.role === 'worker' ? '/all-bookings' : '/'} style={{ color: '#3b5e2b', textDecoration: 'none', fontWeight: 'bold', display: 'inline-block', marginBottom: '20px' }}>
                    ← Назад
                </Link>

                <h1 className="auth-title">Мой профиль</h1>
                
                <div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
                    <p style={{ margin: '0 0 5px 0' }}><b>Логин:</b> {currentUser.login}</p>
                    <p style={{ margin: 0 }}><b>Роль:</b> {currentUser.role}</p>
                </div>

                <form onSubmit={handleUpdate} className="auth-form">
                    <label style={{ fontSize: '14px', color: '#333' }}>Имя:</label>
                    <input className="auth-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />

                    <label style={{ fontSize: '14px', color: '#333', marginTop: '10px' }}>Фамилия:</label>
                    <input className="auth-input" value={form.surname} onChange={e => setForm({...form, surname: e.target.value})} required />

                    <label style={{ fontSize: '14px', color: '#333', marginTop: '10px' }}>Номер комнаты:</label>
                    <input className="auth-input" type="number" value={form.roomNumber} onChange={e => setForm({...form, roomNumber: e.target.value})} />

                    {error && <p className="auth-error">{error}</p>}
                    {success && <p style={{ color: '#82ba41', fontWeight: 'bold', textAlign: 'center' }}>{success}</p>}

                    <button type="submit" className="auth-btn" style={{ marginTop: '20px' }}>Сохранить</button>
                </form>
            </div>
        </div>
    );
}