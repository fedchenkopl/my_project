import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getUsers } from '../api';
import { useAuth } from '../context/AuthContext';
import type { User } from '../types/index';
import EditUserModal from '../components/EditUserModal';

export default function UsersPage() {
    const navigate = useNavigate();
    const { user: currentUser } = useAuth(); // Текущий авторизованный юзер
    const [users, setUsers] = useState<User[]>([]);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    
    // Стейт для модалки редактирования
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const isAdmin = currentUser?.role === 'admin';

    useEffect(() => {
        loadUsers();
    }, []);

    async function loadUsers() {
        try {
            setUsers(await getUsers());
        } catch (err: any) {
            setError(err.message);
        }
    }

    // Логика поиска
    const filteredUsers = users.filter(u => {
        const query = searchQuery.toLowerCase();
        return (
            u.login.toLowerCase().includes(query) ||
            u.name.toLowerCase().includes(query) ||
            u.surname.toLowerCase().includes(query) ||
            (u.contact && u.contact.toLowerCase().includes(query))
        );
    });

    return (
        <div className="page-container">
            <div style={{ marginBottom: '20px' }}>
                <Link to="/" style={{ color: '#82ba41', textDecoration: 'none', fontWeight: 'bold' }}>← Назад к услугам</Link>
            </div>

            <h1 className="page-title">Наша команда и гости</h1>
            {error && <p style={{ color: 'red' }}>{error}</p>}

            {/* ПАНЕЛЬ ПОИСКА */}
            <div className="card-panel" style={{ padding: '20px', marginBottom: '30px' }}>
                <input 
                    type="text" 
                    placeholder="Поиск по имени, логину или контакту..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="auth-input"
                    style={{ marginBottom: 0 }}
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
                {filteredUsers.map((u) => (
                    <div key={u.id} className="card-panel" style={{ padding: '30px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 0 }}>
                        <img 
                            src={`https://ui-avatars.com/api/?name=${u.name}+${u.surname}&size=150&background=82ba41&color=fff`} 
                            alt={u.name} 
                            style={{ width: '90px', height: '90px', borderRadius: '50%', marginBottom: '15px', border: '3px solid #f4fbf4' }} 
                        />
                        <h3 style={{ margin: '0 0 5px 0', color: '#333', fontSize: '18px' }}>{u.name} {u.surname}</h3>
                        
                        <div style={{ color: '#666', fontSize: '14px', marginBottom: '15px' }}>
                            {u.contact && <div style={{ marginBottom: '5px' }}>{u.contact}</div>}
                            {u.roomNumber && <div>Комната: {u.roomNumber}</div>}
                        </div>

                        <span style={{ 
                            padding: '5px 15px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold',
                            backgroundColor: u.role === 'admin' ? '#ffeaa7' : (u.role === 'worker' ? '#e6f4ea' : '#f1f3f4'),
                            color: u.role === 'admin' ? '#d63031' : (u.role === 'worker' ? '#1e8e3e' : '#5f6368'),
                            marginBottom: '15px'
                        }}>
                            {u.role === 'admin' ? 'Администратор' : u.role === 'worker' ? 'Сотрудник' : 'Клиент'}
                        </span>

                        {/* Кнопка редактирования (видна, если это админ ИЛИ если это профиль самого юзера) */}
                        {(isAdmin || currentUser?.id === u.id) && (
                            <button 
                                onClick={() => setSelectedUser(u)}
                                className="btn btn-outline"
                                style={{ width: '100%', marginTop: 'auto', fontSize: '14px', padding: '8px' }}
                            >
                                Редактировать
                            </button>
                        )}
                    </div>
                ))}
                
                {filteredUsers.length === 0 && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#666' }}>
                        Пользователи не найдены.
                    </div>
                )}
            </div>

            {/* РЕНДЕР МОДАЛКИ РЕДАКТИРОВАНИЯ */}
            {selectedUser && (
                <EditUserModal 
                    user={selectedUser}
                    isAdmin={isAdmin}
                    onClose={() => setSelectedUser(null)}
                    onSuccess={loadUsers}
                />
            )}
        </div>
    );
}