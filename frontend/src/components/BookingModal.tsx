import { useState, FormEvent } from 'react';
import { addUserService } from '../api';
import './AddServiceModal.css';

interface Props {
    serviceId: number;
    serviceName: string;
    onClose: () => void;
    onSuccess: () => void;
}

export default function BookingModal({ serviceId, serviceName, onClose, onSuccess }: Props) {
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await addUserService(serviceId, time, date);
            alert('Вы успешно записаны на услугу!');
            onSuccess(); 
            onClose(); 
        } catch (err: any) {
            setError(err.message || 'Ошибка при записи');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Запись на услугу</h2>
                <p style={{ textAlign: 'center', color: '#666', marginBottom: '20px' }}>
                    {serviceName}
                </p>
                
                <form onSubmit={handleSubmit} className="auth-form">
                    <label style={{ fontSize: '14px', color: '#333' }}>Дата:</label>
                    <input
                        className="auth-input"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                    />
                    
                    <label style={{ fontSize: '14px', color: '#333', marginTop: '5px' }}>Время:</label>
                    <input
                        className="auth-input"
                        type="time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        required
                    />
                    
                    {error && <p className="auth-error">{error}</p>}
                    
                    <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                        <button type="button" onClick={onClose} className="delete-btn" style={{ background: '#ccc', color: '#333' }}>
                            Отмена
                        </button>
                        <button type="submit" disabled={loading} className="auth-btn" style={{ marginTop: 0 }}>
                            {loading ? 'Запись...' : 'Записаться'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}