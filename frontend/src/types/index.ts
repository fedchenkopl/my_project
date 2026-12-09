export type UserRole = 'admin' | 'user' | 'worker';
export interface User {
    id: number;
    login: string;
    name: string;
    surname: string;
    roomNumber: number | null;
    contact: string;
    role: UserRole;
}
export interface CreateUserDto {
    login: string;
    password?: string;
    name: string;
    surname: string;
    roomNumber: number | null;
    contact: string;
    role?: UserRole;
}
export interface Service {
    id: number;
    services: string;
    price: number;
    duration: number;
    image?: string | null;
}
export interface UserService {
    id?: number;
    userid: number;
    serviceId: number;
    servingTime: string;
    date: string;
    services: string;
    price: number;
    duration?: number;
    image?: string | null;
    completed: number;
}
export interface AllBooking extends UserService { name: string; surname: string; }
export interface LoginResponse { ok: boolean; }
export interface ApiError { message: string; }
