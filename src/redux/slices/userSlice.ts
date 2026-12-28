import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

export interface UserRole {
    id: string;
    name: string;
    text_id: string;
}

export interface User {
    id: string;
    email: string;
    username: string;
    first_name: string;
    last_name: string;
    full_name: string;
    phone: string;
    is_active: boolean;
    roles: UserRole[];
    date_joined: string;
    last_login: string | null;
}

export interface UserStats {
    total: number;
    active: number;
    inactive: number;
    never_logged_in: number;
    users_with_roles: number;
    users_without_roles: number;
    multi_role_users: number;
    logins_today: number;
    logins_this_week: number;
    role_distribution: { id: string; name: string; member_count: number }[];
    registration_by_month: { month: string; count: number }[];
    recent_logins: { id: string; user_email: string; user_name: string; ip_address: string | null; user_agent: string; created_at: string }[];
    login_by_day: { day: string; count: number }[];
    inactive_users: { id: string; email: string; first_name: string; last_name: string; date_joined: string }[];
    never_logged_users: { id: string; email: string; first_name: string; last_name: string; date_joined: string; is_active: boolean }[];
    no_role_users: { id: string; email: string; first_name: string; last_name: string; is_active: boolean; date_joined: string }[];
}

interface UserState {
    users: User[];
    currentUser: User | null;
    stats: UserStats | null;
    loading: boolean;
    statsLoading: boolean;
    error: string | null;
}

const initialState: UserState = {
    users: [],
    currentUser: null,
    stats: null,
    loading: false,
    statsLoading: false,
    error: null,
};

export const fetchUserStats = createAsyncThunk('users/fetchStats', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get(API_URLS.userStats);
        return response.data?.data || response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data?.detail || 'Failed to fetch user stats');
    }
});

export const fetchAllUsers = createAsyncThunk('users/fetchAll', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get(API_URLS.users);
        return response.data?.results || response.data?.data || response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data?.detail || 'Failed to fetch users');
    }
});

export const fetchUserById = createAsyncThunk('users/fetchById', async (id: string, { rejectWithValue }) => {
    try {
        const response = await api.get(API_URLS.userDetail(id));
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data?.detail || 'Failed to fetch user');
    }
});

