import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

interface UserRole {
    id: string;
    name: string;
    text_id: string;
}

interface User {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    department: string;
    job_title: string;
    is_active: boolean;
    avatar: string | null;
    roles: UserRole[];
}

interface AuthState {
    user: User | null;
    token: string | null;
    refreshToken: string | null;
    loading: boolean;
    error: string | null;
    isAuthenticated: boolean;
}

const initialState: AuthState = {
    user: null,
    token: typeof window !== 'undefined' ? localStorage.getItem('access_token') : null,
    refreshToken: typeof window !== 'undefined' ? localStorage.getItem('refresh_token') : null,
    loading: false,
    error: null,
    isAuthenticated: typeof window !== 'undefined' ? !!localStorage.getItem('access_token') : false,
};

export const login = createAsyncThunk(
    'auth/login',
    async (credentials: { email: string; password: string }, { rejectWithValue }) => {
        try {
            const response = await api.post(API_URLS.login, credentials);
            return response.data;
        } catch (error: any) {
            const message =
                error.response?.data?.detail ||
                error.response?.data?.error ||
                'Invalid email or password';
            return rejectWithValue(message);
        }
    }
);

export const fetchCurrentUser = createAsyncThunk(
    'auth/fetchCurrentUser',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get(API_URLS.me);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to fetch user');
        }
    }
);

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout(state) {
            state.user = null;
            state.token = null;
            state.refreshToken = null;
            state.isAuthenticated = false;
            state.error = null;
            if (typeof window !== 'undefined') {
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
            }
        },
        clearError(state) {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(login.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.token = action.payload.access;
                state.refreshToken = action.payload.refresh;
                state.isAuthenticated = true;
                if (typeof window !== 'undefined') {
                    localStorage.setItem('access_token', action.payload.access);
                    localStorage.setItem('refresh_token', action.payload.refresh);
                }
            })
            .addCase(login.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(fetchCurrentUser.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchCurrentUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
            })
            .addCase(fetchCurrentUser.rejected, (state) => {
                state.loading = false;
                state.user = null;
                state.isAuthenticated = false;
                state.token = null;
                state.refreshToken = null;
                if (typeof window !== 'undefined') {
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                }
            });
    },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
