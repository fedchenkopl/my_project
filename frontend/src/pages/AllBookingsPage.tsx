import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllUserServices, completeUserService } from '../api';
import { useAuth } from '../context/AuthContext';
import type { AllBooking } from '../types/index';
import CustomSelect from '../components/CustomSelect';
import './MyServicesPage.css'; 

export default function AllBookingsPage() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [records, setRecords] = useState<AllBooking[]>([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    // Стейты для поиска и фильтра
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const canComplete = user?.role === 'admin' || user?.role === 'worker';
    const initials = user ? `${user.name[0]}${user.surname[0]}` : '';

    useEffect(() => { loadRecords(); }, []);

    async function loadRecords() {
        try {
            setLoading(true);
            setRecords(await getAllUserServices());
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleComplete(userid: number, serviceId: number, date: string, servingTime: string) {
        if (!window.confirm('Отметить услугу как выполненную?')) return;
        try {
            await completeUserService(userid, serviceId, date, servingTime);
            loadRecords(); 
        } catch (err: any) {
            alert(err.message);
        }
    }

    // ЛОГИКА ФИЛЬТРАЦИИ
    const filteredRecords = records.filter(r => {
        const matchesSearch = 
            r.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
            r.surname.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.services.toLowerCase().includes(searchQuery.toLowerCase());
            
        const matchesStatus = 
            statusFilter === 'all' ? true : 
            statusFilter === 'completed' ? r.completed === 1 : 
            r.completed === 0;

        return matchesSearch && matchesStatus;
    });

    const statusOptions = [
        { value: 'all', label: 'Все статусы' },
        { value: 'pending', label: 'Ожидает выполнения' },
        { value: 'completed', label: 'Выполнено' }
    ];

    return (
        <div className="page-container">
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '30px', background: '#fff', padding: '15px 20px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginRight: 'auto', cursor: 'pointer' }} onClick={() => navigate('/profile')}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#82ba41', color: '#fff', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold' }}>{initials}</div>
                    <span style={{ fontWeight: 'bold', color: '#3b5e2b' }}>{user?.name} {user?.role === 'worker' && '(Сотрудник)'}</span>
                </div>
                
                {user?.role === 'admin' && (
                    <button onClick={() => navigate('/')} className="btn btn-outline" style={{ marginRight: '10px' }}>К услугам</button>
                )}
                <button onClick={logout} className="btn btn-danger">Выйти</button>
            </div>

            <h1 className="page-title">Все записи клиентов</h1>
            
            {error && <div style={{ padding: '15px', background: '#ffe6e6', color: '#d63031', borderRadius: '8px', marginBottom: '20px' }}>{error}</div>}

            {/* ПАНЕЛЬ ПОИСКА И ФИЛЬТРОВ ДЛЯ АДМИНА */}
            <div className="card-panel" style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', padding: '20px' }}>
                <input 
                    type="text" 
                    placeholder="Поиск по клиенту или услуге..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="auth-input"
                    style={{ flex: '1 1 200px', marginBottom: 0 }}
                />
                <CustomSelect 
                    options={statusOptions} 
                    value={statusFilter} 
                    onChange={setStatusFilter} 
                    placeholder="Статус" 
                />
            </div>

            {loading ? <p>Загрузка...</p> : filteredRecords.length === 0 ? (
                <div className="card-panel" style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <h2 style={{ color: '#3b5e2b', fontWeight: 'normal' }}>Записей не найдено</h2>
                </div>
            ) : (
                <div className="card-panel" style={{ padding: 0, overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ background: '#f4fbf4', borderBottom: '1px solid #eee' }}>
                            <tr>
                                <th style={{ padding: '15px 20px', color: '#3b5e2b', fontWeight: '600' }}>Клиент</th>
                                <th style={{ padding: '15px 20px', color: '#3b5e2b', fontWeight: '600' }}>Услуга</th>
                                <th style={{ padding: '15px 20px', color: '#3b5e2b', fontWeight: '600' }}>Дата и время</th>
                                <th style={{ padding: '15px 20px', color: '#3b5e2b', fontWeight: '600' }}>Статус</th>
                                {canComplete && <th style={{ padding: '15px 20px', color: '#3b5e2b', fontWeight: '600' }}>Действие</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRecords.map((r, index) => (
                                <tr key={`${r.userid}-${r.serviceId}-${r.date}-${r.servingTime}`} style={{ borderBottom: '1px solid #f0f0f0', background: r.completed ? '#fafdf7' : 'white' }}>
                                    <td style={{ padding: '15px 20px' }}>{r.name} {r.surname}</td>
                                    <td style={{ padding: '15px 20px' }}>{r.services} <br/><span style={{ fontSize: '12px', color: '#999' }}>{r.price} руб.</span></td>
                                    <td style={{ padding: '15px 20px' }}>{r.date} в {r.servingTime}</td>
                                    <td style={{ padding: '15px 20px', fontWeight: 'bold', color: r.completed ? '#82ba41' : '#f39c12' }}>
                                        {r.completed ? 'Выполнено' : 'Ожидает'}
                                    </td>
                                    {canComplete && (
                                        <td style={{ padding: '15px 20px' }}>
                                            {!r.completed && (
                                                <button onClick={() => handleComplete(r.userid, r.serviceId, r.date, r.servingTime)} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '13px' }}>
                                                    Отметить готовым
                                                </button>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}