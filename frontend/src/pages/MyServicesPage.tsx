import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getMyServices, deleteUserService } from '../api';
import { useAuth } from '../context/AuthContext'; // КОНТЕКСТ
import type { UserService } from '../types/index';
import './MyServicesPage.css';

export default function MyServicesPage() {
    const navigate = useNavigate();
    const { user } = useAuth(); // Для проверки, что мы авторизованы
    const [records, setRecords] = useState<UserService[]>([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) { navigate('/'); return; }
        loadRecords();
    }, [user, navigate]);

    async function loadRecords() {
        try {
            setLoading(true);
            setRecords(await getMyServices());
            setError('');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete(serviceId: number, date: string, servingTime: string) {
        if (!window.confirm('Вы уверены, что хотите отменить запись?')) return;
        try {
            await deleteUserService(serviceId, date, servingTime);
            loadRecords();
        } catch (err: any) {
            setError(err.message);
        }
    }

    return (
        <div className="my-services-layout">
            <div className="top-bar-myservices">
                <Link to="/" className="back-link">← Назад к услугам</Link>
            </div>

            <h1 style={{ fontSize: '36px', fontWeight: 'normal', color: '#333' }}>Мои записи</h1>
            <p style={{ color: '#666', marginBottom: '20px' }}>Здесь отображаются все ваши активные записи.</p>

            {error && <div style={{ padding: '15px', background: '#ffe6e6', color: '#d63031', borderRadius: '5px', marginBottom: '20px' }}>{error}</div>}

            {loading ? <p>Загрузка...</p> : records.length === 0 ? (
                <div style={{ padding: '40px', background: '#f9f9f9', borderRadius: '8px', textAlign: 'center', color: '#666' }}>
                    <h2>У вас пока нет записей</h2>
                    <Link to="/" style={{ color: '#82ba41', fontWeight: 'bold', textDecoration: 'none' }}>Перейти к услугам →</Link>
                </div>
            ) : (
                <div className="my-services-grid">
                    {records.map((r, index) => (
                        <div key={`${r.serviceId}-${r.date}-${r.servingTime}-${index}`} className="my-service-card">
                            {typeof r.image === 'string' && (r.image.startsWith('data:image/') || /^https?:\/\//i.test(r.image)) ? (
                                <img className="my-service-image" src={r.image} alt={r.services} />
                            ) : (
                                <div className="my-service-image my-service-placeholder">{r.services.charAt(0).toUpperCase()}</div>
                            )}
                            
                            <div className="my-service-content">
                                <h3 className="my-service-title">{r.services}</h3>
                                <div className="my-service-info">
                                    <div>Дата: {r.date}</div>
                                    <div>Время: {r.servingTime}</div>
                                </div>
                                <div className="my-service-price">{r.price} руб.</div>
                                <button onClick={() => handleDelete(r.serviceId, r.date, r.servingTime)} className="cancel-btn">
                                    Отменить запись
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}