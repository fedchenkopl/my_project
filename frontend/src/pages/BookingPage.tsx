import { useState, useEffect, FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { getServiceById, addUserService } from '../api';
import type { Service } from '../types/index';

export default function BookingPage() {
    const { serviceId } = useParams(); 
    const navigate = useNavigate();
    
    const [service, setService] = useState<Service | null>(null);
    const [date, setDate] = useState<Date | null>(new Date());
    const [time, setTime] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (serviceId) {
            getServiceById(Number(serviceId))
                .then(setService)
                .catch(err => setError(err.message));
        }
    }, [serviceId]);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError('');

        if (!date) return setError('Выберите дату');
        if (!time) return setError('Введите время');

        // Проверка формата времени (ЧЧ:ММ)
        const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
        if (!timeRegex.test(time)) {
            return setError('Введите время в формате ЧЧ:ММ (например, 14:30)');
        }

        const [hours, minutes] = time.split(':').map(Number);
        
        // Проверка рабочих часов (с 09:00 до 20:00)
        if (hours < 9 || hours > 20 || (hours === 20 && minutes > 0)) {
            return setError('Запись доступна с 09:00 до 20:00');
        }
        if (service && hours * 60 + minutes + service.duration > 20 * 60) {
            return setError('Выберите время, чтобы услуга завершилась до 20:00');
        }

        const selectedDateTime = new Date(date);
        selectedDateTime.setHours(hours, minutes);

        if (selectedDateTime <= new Date()) {
            return setError('Выбранное время уже прошло. Пожалуйста, выберите будущее время.');
        }

        const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

        setLoading(true);
        try {
            await addUserService(Number(serviceId), time, formattedDate);
            alert('Вы успешно записаны!');
            navigate('/my-services'); 
        } catch (err: any) {
            setError(err.message || 'Ошибка при записи');
        } finally {
            setLoading(false);
        }
    }

    if (!service) {
        return <div className="page-container" style={{ textAlign: 'center' }}>Загрузка...</div>;
    }

    return (
        <div className="page-container">
            <div className="auth-container" style={{ minHeight: 'auto' }}>
                <div className="auth-card" style={{ maxWidth: '500px' }}>
                    <button 
                        onClick={() => navigate('/')} 
                        className="btn btn-outline" 
                        style={{ marginBottom: '20px', padding: '8px 16px', border: 'none' }}
                    >
                        ← Назад к услугам
                    </button>
                    
                    <h1 className="auth-title">Запись на услугу</h1>
                    
                    <div className="card-panel" style={{ padding: '20px', marginBottom: '25px', textAlign: 'center', backgroundColor: '#f4fbf4' }}>
                        <h2 style={{ margin: '0 0 10px 0', color: '#3b5e2b', fontSize: '22px' }}>{service.services}</h2>
                        <p style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: '#82ba41' }}>{service.price} руб.</p>
                        <p style={{ margin: '5px 0 0 0', color: '#888', fontSize: '14px' }}>{service.duration} минут</p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        <label style={{ fontSize: '15px', color: '#333', fontWeight: '600', marginBottom: '10px' }}>Выберите дату:</label>
                        <DatePicker
                            selected={date}
                            onChange={(d) => setDate(d)}
                            dateFormat="dd.MM.yyyy"
                            minDate={new Date()}
                            locale="ru"
                            className="auth-input"
                            wrapperClassName="w-full"
                            placeholderText="дд.мм.гггг"
                        />
                        
                        <label style={{ fontSize: '15px', color: '#333', fontWeight: '600', marginBottom: '10px', marginTop: '10px' }}>Введите время:</label>
                        <input 
                            className="auth-input" 
                            type="text" 
                            placeholder="ЧЧ:ММ (например, 14:30)"
                            value={time} 
                            onChange={(e) => {
                                // Простая маска для ввода
                                let val = e.target.value.replace(/[^\d:]/g, '');
                                if (val.length === 2 && !val.includes(':')) val += ':';
                                setTime(val);
                            }} 
                            maxLength={5}
                            required 
                        />
                        <p style={{ fontSize: '13px', color: '#888', marginTop: '-5px', marginBottom: '15px' }}>
                            Доступное время: с 09:00 до 20:00
                        </p>
                        
                        {error && <p className="auth-error">{error}</p>}
                        
                        <button type="submit" disabled={loading} className="auth-btn">
                            {loading ? 'Запись...' : 'Подтвердить запись'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}