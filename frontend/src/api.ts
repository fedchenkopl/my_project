import type { User, CreateUserDto, Service, UserService, LoginResponse, ApiError, AllBooking } from './types/index';

// Для разработки используется прокси Vite. Для Android/production укажите VITE_API_URL.
const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${BASE}${url}`, {
        ...options,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        }
    });

    let data: unknown = null;
    try { data = await response.json(); } catch { /* Пустой ответ */ }
    if (!response.ok) {
        const errorData = data as ApiError | null;
        throw new Error(errorData?.message || `Ошибка ${response.status}`);
    }
    return data as T;
}

export const login = (login: string, password: string): Promise<LoginResponse> =>
    request('/auth', { method: 'POST', body: JSON.stringify({ login, password }) });
export const logout = (): Promise<LoginResponse> => request('/auth', { method: 'DELETE' });

export const getMe = (): Promise<User> => request('/user/me');
export const getUsers = (): Promise<User[]> => request('/user');
export const getUserById = (id: number): Promise<User> => request(`/user/${id}`);
export const getUserByLogin = (login: string): Promise<User> => request(`/user/login/${encodeURIComponent(login)}`);
export const addUser = (user: CreateUserDto): Promise<User> => request('/user', { method: 'POST', body: JSON.stringify(user) });
export const editUserById = (id: number, user: Partial<CreateUserDto>): Promise<User> =>
    request(`/user/${id}`, { method: 'PUT', body: JSON.stringify(user) });
export const deleteUserById = (id: number): Promise<{ ok: boolean }> => request(`/user/${id}`, { method: 'DELETE' });

export const getServices = (): Promise<Service[]> => request('/service');
export const getServiceById = (id: number): Promise<Service> => request(`/service/${id}`);
export const addService = (services: string, price: number, duration: number, image?: string | null): Promise<Service> =>
    request('/service', { method: 'POST', body: JSON.stringify({ services, price, duration, image: image ?? null }) });
export const editServiceById = (id: number, services: string, price: number, duration: number, image?: string | null): Promise<Service> =>
    request(`/service/${id}`, { method: 'PUT', body: JSON.stringify({ services, price, duration, image }) });
export const deleteServiceById = (id: number): Promise<{ ok: boolean }> => request(`/service/${id}`, { method: 'DELETE' });

export const getMyServices = (): Promise<UserService[]> => request('/usersservice');
export const addUserService = (serviceId: number, servingTime: string, date: string): Promise<UserService> =>
    request('/usersservice', { method: 'POST', body: JSON.stringify({ serviceId, servingTime, date }) });
export const deleteUserService = (serviceId: number, date: string, servingTime: string): Promise<{ ok: boolean }> =>
    request(`/usersservice/${serviceId}/${encodeURIComponent(date)}/${encodeURIComponent(servingTime)}`, { method: 'DELETE' });
export const getAllUserServices = (): Promise<AllBooking[]> => request('/usersservice/all');
export const completeUserService = (userid: number, serviceId: number, date: string, servingTime: string): Promise<{ ok: boolean }> =>
    request(`/usersservice/complete/${userid}/${serviceId}/${encodeURIComponent(date)}/${encodeURIComponent(servingTime)}`, { method: 'PUT' });
