import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { login as apiLogin, logout as apiLogout, getMe } from '../api';
import type { User } from '../types/index';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (login: string, pass: string) => Promise<void>;
    logout: () => Promise<void>;
    updateUser: (user: User) => void;
}
const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        getMe()
            .then((currentUser) => {
                if (active) {
                    setUser(currentUser);
                    localStorage.setItem('user', JSON.stringify(currentUser));
                }
            })
            .catch(() => {
                if (active) {
                    setUser(null);
                    localStorage.removeItem('user');
                }
            })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, []);

    async function login(loginStr: string, password: string) {
        await apiLogin(loginStr, password);
        try {
            const currentUser = await getMe();
            localStorage.setItem('user', JSON.stringify(currentUser));
            setUser(currentUser);
            navigate(currentUser.role === 'worker' ? '/all-bookings' : '/');
        } catch (error) {
            await apiLogout().catch(() => undefined);
            throw error;
        }
    }

    async function logout() {
        try { await apiLogout(); }
        finally {
            localStorage.removeItem('user');
            setUser(null);
            navigate('/');
        }
    }

    function updateUser(newUser: User) {
        localStorage.setItem('user', JSON.stringify(newUser));
        setUser(newUser);
    }

    return <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth должен использоваться внутри AuthProvider');
    return context;
};
