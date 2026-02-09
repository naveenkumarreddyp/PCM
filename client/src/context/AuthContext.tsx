import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { API_BASE_URL } from '../lib/config';

export type UserRole = 'ADMIN' | 'DISTRICT_MANAGER' | 'STATE_MANAGER' | 'MARKETING_MANAGER';

export interface User {
    _id: string;
    name: string;
    email: string;
    role: UserRole;
    stateId?: { _id: string; name: string; code: string };
    districtId?: { _id: string; name: string };
    isActive: boolean;
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    hasRole: (roles: UserRole[]) => boolean;
    canAccessState: (stateId: string) => boolean;
    canAccessDistrict: (districtId: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'dealer_cert_user';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Load user from localStorage on mount
        const savedUser = localStorage.getItem(STORAGE_KEY);
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (e) {
                localStorage.removeItem(STORAGE_KEY);
            }
        }
        setIsLoading(false);
    }, []);

    const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
        try {
            const response = await fetch(`${API_BASE_URL}/users/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (data.success && data.data) {
                setUser(data.data);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(data.data));
                return { success: true };
            } else {
                return { success: false, error: data.error || 'Login failed' };
            }
        } catch (error) {
            return { success: false, error: 'Network error. Please try again.' };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem(STORAGE_KEY);
    };

    const hasRole = (roles: UserRole[]): boolean => {
        return user ? roles.includes(user.role) : false;
    };

    const canAccessState = (stateId: string): boolean => {
        if (!user) return false;
        if (user.role === 'ADMIN' || user.role === 'MARKETING_MANAGER') return true;
        if (user.role === 'STATE_MANAGER' && user.stateId?._id === stateId) return true;
        if (user.role === 'DISTRICT_MANAGER' && user.stateId?._id === stateId) return true;
        return false;
    };

    const canAccessDistrict = (districtId: string): boolean => {
        if (!user) return false;
        if (user.role === 'ADMIN' || user.role === 'MARKETING_MANAGER' || user.role === 'STATE_MANAGER') return true;
        if (user.role === 'DISTRICT_MANAGER' && user.districtId?._id === districtId) return true;
        return false;
    };

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated: !!user,
            isLoading,
            login,
            logout,
            hasRole,
            canAccessState,
            canAccessDistrict,
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

// Role labels for display
export const roleLabels: Record<UserRole, string> = {
    ADMIN: 'System Admin',
    DISTRICT_MANAGER: 'District Manager',
    STATE_MANAGER: 'State Manager',
    MARKETING_MANAGER: 'Marketing Manager',
};

// Role colors for badges
export const roleColors: Record<UserRole, string> = {
    ADMIN: 'bg-purple-100 text-purple-800',
    DISTRICT_MANAGER: 'bg-blue-100 text-blue-800',
    STATE_MANAGER: 'bg-green-100 text-green-800',
    MARKETING_MANAGER: 'bg-orange-100 text-orange-800',
};
