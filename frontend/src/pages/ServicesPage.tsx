import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getServices, deleteServiceById } from '../api';
import { useAuth } from '../context/AuthContext';
import type { Service } from '../types/index';
import AddServiceModal from '../components/AddServiceModal'; 
import EditServiceModal from '../components/EditServiceModal'; // <-- ИМПОРТ
import CustomSelect from '../components/CustomSelect';
import './ServicesPage.css';

export default function ServicesPage() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [services, setServices] = useState<Service[]>([]);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false); 
    
    // Стейт для редактируемой услуги
    const [editingService, setEditingService] = useState<Service | null>(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [maxDuration, setMaxDuration] = useState<string>('');
    const [sortBy, setSortBy] = useState<string>('default');

    const isAdmin = user?.role === 'admin';
    const isWorker = user?.role === 'worker';
    const isUser = user?.role === 'user'; 

    useEffect(() => {
        if (isWorker) { navigate('/all-bookings'); return; }
        loadServices();
    }, [isWorker, navigate]);

    async function loadServices() {
        try { setServices(await getServices()); } catch (err: any) { setError(err.message); }
    }

    async function handleDelete(id: number) {
        if (!window.confirm('Удалить услугу?')) return;
        try { await deleteServiceById(id); loadServices(); } catch (err: any) { setError(err.message); }
    }

    const initials = user ? `${user.name[0] || ''}${user.surname[0] || ''}` : '';

    const filteredServices = services.filter(service => {
        const matchesName = service.services.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesDuration = maxDuration ? service.duration <= Number(maxDuration) : true;
        return matchesName && matchesDuration;
    });

    const sortedAndFilteredServices = [...filteredServices].sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'duration-asc') return a.duration - b.duration;
        if (sortBy === 'duration-desc') return b.duration - a.duration;
        return 0;
    });

    const durationOptions = [
        { value: '', label: 'Любая длительность' },
        { value: '30', label: 'До 30 мин' },
        { value: '60', label: 'До 60 мин' },
        { value: '90', label: 'До 90 мин' },
        { value: '120', label: 'До 120 мин' }
    ];

    const sortOptions = [
        { value: 'default', label: 'По умолчанию' },
        { value: 'price-asc', label: 'Цена: по возрастанию' },
        { value: 'price-desc', label: 'Цена: по убыванию' },
        { value: 'duration-asc', label: 'Длительность: по возрастанию' },
        { value: 'duration-desc', label: 'Длительность: по убыванию' }
    ];

    if (isWorker) return null;

    return (
        <div className="page-container">
            <div className="top-bar">
                {user ? (
                    <>
                        <div className="profile-shortcut" onClick={() => navigate('/profile')} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') navigate('/profile'); }}>
                            <div className="profile-avatar">
                                {initials}
                            </div>
                            <span>{user.name}</span>
                        </div>
                        {isUser && <button className="btn btn-outline" onClick={() => navigate('/my-services')}>Мои записи</button>}
                        {isAdmin && <button className="btn btn-outline" onClick={() => navigate('/all-bookings')}>Все записи</button>}
                        {isAdmin && <button className="btn btn-outline" onClick={() => navigate('/users')}>Пользователи</button>}
                        {isAdmin && <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>Добавить</button>}
                        <button className="btn btn-danger" onClick={logout}>Выйти</button>
                    </>
                ) : (
                    <>
                        <div style={{ display: 'flex', alignItems: 'center', marginRight: 'auto' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#e0e0e0', color: '#888', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '20px' }}>?</div>
                        </div>
                        <button className="btn btn-outline" onClick={() => navigate('/login')}>Войти</button>
                        <button className="btn btn-primary" onClick={() => navigate('/register')}>Регистрация</button>
                    </>
                )}
            </div>

            <div className="card-panel services-filters">
                <input 
                    type="text" 
                    placeholder="Поиск по названию..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="auth-input"
                    style={{ flex: '1 1 200px', marginBottom: 0 }}
                />
                <CustomSelect options={durationOptions} value={maxDuration} onChange={setMaxDuration} placeholder="Длительность" />
                <CustomSelect options={sortOptions} value={sortBy} onChange={setSortBy} placeholder="Сортировка" />
            </div>

            {error && <p style={{ color: 'red', fontWeight: 'bold' }}>{error}</p>}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '25px' }}>
                {sortedAndFilteredServices.map((s) => (
                    <div key={s.id} className="service-card">
                        {typeof s.image === 'string' && (s.image.startsWith('data:image/') || /^https?:\/\//i.test(s.image)) ? (
                            <img src={s.image} alt={s.services} className="service-image" />
                        ) : (
                            <div className="service-placeholder" aria-label="Фото услуги отсутствует">
                                {s.services.charAt(0).toUpperCase()}
                            </div>
                        )}

                        <div className="service-content">
                            <h3 className="service-title">{s.services}</h3>
                            
                            <div className="service-features">
                                <span>{s.duration} мин</span>
                            </div>

                            <div className="service-actions">
                                <div className="service-price">{s.price} руб.</div>
                                
                                {isAdmin ? (
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        {/* Кнопка РЕДАКТИРОВАТЬ */}
                                        <button onClick={() => setEditingService(s)} className="btn btn-outline" style={{ flex: 1 }}>
                                            Изменить
                                        </button>
                                        {/* Кнопка УДАЛИТЬ */}
                                        <button onClick={() => handleDelete(s.id)} className="btn btn-danger" style={{ flex: 1 }}>
                                            Удалить
                                        </button>
                                    </div>
                                ) : (
                                    <button className="btn btn-primary service-book-button" onClick={() => {
                                        if (!user) { alert('Войдите в аккаунт!'); navigate('/login'); } 
                                        else { navigate(`/book/${s.id}`); }
                                    }}>
                                        Записаться
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {sortedAndFilteredServices.length === 0 && (
                <div className="card-panel" style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <h2 style={{ color: '#3b5e2b', fontWeight: 'normal' }}>Ничего не найдено</h2>
                    <p style={{ color: '#888', marginBottom: '20px' }}>Попробуйте изменить параметры поиска.</p>
                    <button className="btn btn-outline" onClick={() => { setSearchQuery(''); setMaxDuration(''); setSortBy('default'); }}>
                        Сбросить фильтры
                    </button>
                </div>
            )}

            {isModalOpen && <AddServiceModal onClose={() => setIsModalOpen(false)} onSuccess={loadServices} />}
            
            {/* МОДАЛКА РЕДАКТИРОВАНИЯ */}
            {editingService && (
                <EditServiceModal 
                    service={editingService}
                    onClose={() => setEditingService(null)}
                    onSuccess={loadServices}
                />
            )}
        </div>
    );
}