import { useState, useRef, useEffect } from 'react';

export interface Option {
    value: string | number;
    label: string;
}

interface Props {
    options: Option[];
    value: string | number;
    onChange: (val: string) => void;
    placeholder: string;
    minWidth?: string;
}

export default function CustomSelect({ options, value, onChange, placeholder, minWidth = '180px' }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const selectedOption = options.find(opt => opt.value === value);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div ref={wrapperRef} style={{ position: 'relative', minWidth }}>
            <div 
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    padding: '10px 15px',
                    backgroundColor: '#fff',
                    border: isOpen ? '1px solid #82ba41' : '1px solid #ddd',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    color: selectedOption ? '#333' : '#888',
                    transition: 'all 0.2s',
                    boxShadow: isOpen ? '0 0 0 3px rgba(130, 186, 65, 0.15)' : 'none',
                    fontFamily: 'Montserrat, sans-serif'
                }}
            >
                <span>{selectedOption ? selectedOption.label : placeholder}</span>
                <span style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', fontSize: '10px', color: '#82ba41' }}>▼</span>
            </div>

            {isOpen && (
                <div style={{
                    position: 'absolute', top: '100%', left: 0, right: 0,
                    backgroundColor: '#fff', border: '1px solid #eee', borderRadius: '6px',
                    marginTop: '5px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', zIndex: 100, overflow: 'hidden'
                }}>
                    {options.map((opt) => (
                        <div
                            key={opt.value}
                            onClick={() => { onChange(String(opt.value)); setIsOpen(false); }}
                            style={{
                                padding: '10px 15px', cursor: 'pointer',
                                backgroundColor: value === opt.value ? '#f4fbf4' : '#fff',
                                color: value === opt.value ? '#3b5e2b' : '#333',
                                fontWeight: value === opt.value ? 'bold' : 'normal',
                                fontFamily: 'Montserrat, sans-serif',
                                fontSize: '14px'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f4fbf4'}
                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = value === opt.value ? '#f4fbf4' : '#fff'}
                        >
                            {opt.label}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}