import { useState, FormEvent } from 'react';
import { editUserById } from '../api';
import type { User } from '../types/index';
import './AddServiceModal.css'; // Используем стили модалки

interface Props {
    user: User;
    isAdmin: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function EditUserModal({ user, isAdmin, onClose, onSuccess }: Props) {
    const [form, setForm] = useState({
        name: user.name,
        surname: user.surname,
        roomNumber: user.roomNumber || '',
        contact: user.contact,
        role: user.role
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await editUserById(user.id, {
                login: user.login,
                name: form.name,
                surname: form.surname,
                roomNumber: form.roomNumber ? Number(form.roomNumber) : null,
                contact: form.contact,
                role: form.role as any
            });
            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.message || 'Ошибка обновления');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Редактирование профиля</h2>
                <p style={{ textAlign: 'center', color: '#666', marginBottom: '20px' }}>Логин: {user.login}</p>
                
                <form onSubmit={handleSubmit} className="auth-form">
                    <label style={{ fontSize: '14px', color: '#333' }}>Имя:</label>
                    <input className="auth-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />

                    <label style={{ fontSize: '14px', color: '#333', marginTop: '10px' }}>Фамилия:</label>
                    <input className="auth-input" value={form.surname} onChange={e => setForm({...form, surname: e.target.value})} required />

                    <label style={{ fontSize: '14px', color: '#333', marginTop: '10px' }}>Номер комнаты:</label>
                    <input className="auth-input" type="number" value={form.roomNumber} onChange={e => setForm({...form, roomNumber: e.target.value})} />

                    <label style={{ fontSize: '14px', color: '#333', marginTop: '10px' }}>Телефон / Email:</label>
                    <input className="auth-input" value={form.contact} onChange={e => setForm({...form, contact: e.target.value})} required />

                    {/* Смена роли ТОЛЬКО для админа */}
                    {isAdmin && (
                        <>
                            <label style={{ fontSize: '14px', color: '#333', marginTop: '10px' }}>Роль:</label>
                            <select 
                                className="auth-input" 
                                value={form.role} 
                                onChange={e => setForm({...form, role: e.target.value})}
                                style={{ cursor: 'pointer' }}
                            >
                                <option value="user">Клиент</option>
                                <option value="worker">Сотрудник</option>
                                <option value="admin">Администратор</option>
                            </select>
                        </>
                    )}

                    {error && <p className="auth-error">{error}</p>}
                    
                    <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                        <button type="button" onClick={onClose} className="delete-btn" style={{ background: '#ccc', color: '#333' }}>Отмена</button>
                        <button type="submit" disabled={loading} className="auth-btn" style={{ marginTop: 0 }}>
                            {loading ? 'Сохранение...' : 'Сохранить'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}