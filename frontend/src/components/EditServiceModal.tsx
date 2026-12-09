import { useState, FormEvent, ChangeEvent } from 'react';
import { editServiceById } from '../api';
import type { Service } from '../types/index';
import './AddServiceModal.css'; // Используем те же стили, что и для добавления

interface Props {
    service: Service;
    onClose: () => void;
    onSuccess: () => void;
}

export default function EditServiceModal({ service, onClose, onSuccess }: Props) {
    const [name, setName] = useState(service.services);
    const [price, setPrice] = useState(service.price.toString());
    const [duration, setDuration] = useState(service.duration.toString());
    const [image, setImage] = useState<string | null>(service.image || null);
    const [fileName, setFileName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

        function handleImageChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (file) {
            setFileName(file.name);
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const MAX_SIZE = 600; // Максимальная ширина или высота 600px
                    let width = img.width;
                    let height = img.height;

                    // Вычисляем новые пропорции
                    if (width > height && width > MAX_SIZE) {
                        height *= MAX_SIZE / width;
                        width = MAX_SIZE;
                    } else if (height > MAX_SIZE) {
                        width *= MAX_SIZE / height;
                        height = MAX_SIZE;
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, width, height);
                    
                    // Сохраняем как JPEG с качеством 70% (сильно уменьшает вес)
                    setImage(canvas.toDataURL('image/jpeg', 0.7)); 
                };
                img.src = event.target?.result as string;
            };
            reader.readAsDataURL(file);
        }
    }
    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Вызываем функцию обновления из api.ts
            await editServiceById(service.id, name, Number(price), Number(duration), image);
            onSuccess(); // Обновляем список услуг на главной
            onClose();   // Закрываем окно
        } catch (err: any) {
            setError(err.message || 'Ошибка обновления');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Редактирование услуги</h2>
                <form onSubmit={handleSubmit} className="auth-form">
                    <input className="auth-input" placeholder="Название" value={name} onChange={(e) => setName(e.target.value)} required />
                    <input className="auth-input" type="number" placeholder="Цена (руб.)" value={price} onChange={(e) => setPrice(e.target.value)} required />
                    <input className="auth-input" type="number" placeholder="Длительность (мин)" value={duration} onChange={(e) => setDuration(e.target.value)} required />
                    
                    <div style={{ marginTop: '10px' }}>
                        <label htmlFor="edit-file-upload" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '15px', backgroundColor: '#f4fbf4', color: '#3b5e2b', border: '2px dashed #82ba41', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s', textAlign: 'center' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e8f5e8'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f4fbf4'}>
                            <span style={{ fontSize: '24px', marginBottom: '5px' }}>+</span>
                            {fileName ? `Выбрано: ${fileName}` : 'Нажмите, чтобы изменить фото'}
                        </label>
                        <input id="edit-file-upload" type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                    </div>

                    {image && (
                        <div style={{ marginTop: '10px', textAlign: 'center' }}>
                            <img src={image} alt="Превью" style={{ width: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #ddd' }} />
                            <button type="button" onClick={() => { setImage(null); setFileName(''); }} style={{ background: 'none', border: 'none', color: '#d63031', cursor: 'pointer', marginTop: '5px', fontSize: '12px', fontWeight: 'bold' }}>Удалить фото</button>
                        </div>
                    )}
                    
                    {error && <p className="auth-error">{error}</p>}
                    
                    <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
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