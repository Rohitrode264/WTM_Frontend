import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import api from '../helpers/api';

interface User {
    id: string;
    userId?: string;
    name?: string;
    fullName?: string;
    email?: string;
    phone?: string;
    phoneNumber?: string;
    role?: string;
    contractorId?: string;
    status?: string;
    totalOrders?: number;
    totalWaterSupplied?: number;
    [key: string]: any;
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (accessToken: string, refreshToken: string, userData: User) => void;
    logout: () => void;
    checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const login = (accessToken: string, refreshToken: string, userData: User) => {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        
        // Normalize user data from login response
        const normalizedUser = {
            ...userData,
            id: userData.userId || userData.id || userData._id,
            name: userData.fullName || userData.name,
            fullName: userData.fullName || userData.name,
        };
        setUser(normalizedUser);
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setUser(null);
    };

    const checkAuth = async () => {
        setIsLoading(true);
        const token = localStorage.getItem('accessToken');

        if (token) {
            try {
                // Verify token with backend by getting user details
                const response = await api.get('/auth/me');
                const rawUser = response.data.data;
                
                // Map backend contractor object to our User interface
                const mappedUser: User = {
                    ...rawUser,
                    id: rawUser._id || rawUser.userId,
                    name: rawUser.name || rawUser.fullName,
                    fullName: rawUser.name || rawUser.fullName,
                    phone: rawUser.phone || rawUser.phoneNumber
                };
                
                setUser(mappedUser);
            } catch (error) {
                console.error('Auth verification failed', error);
                logout();
            }
        } else {
            setUser(null);
        }

        setIsLoading(false);
    };

    // Perform initial check on mount
    useEffect(() => {
        checkAuth();
    }, []);

    const value = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        checkAuth
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
