import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

interface AuditLog {
    id: string;
    user: string | null;
    user_email: string | null;
    user_name: string;
    action_type: string;
    entity_name: string;
    entity_id: string;
    description: string;
    ip_address: string | null;
    user_agent: string;
    old_values: any;
    new_values: any;
    created_at: string;
}

interface AuditLogStats {
    total: number;
    today: number;
    this_week: number;
    this_month: number;
    unique_users: number;
    unique_entities: number;
    by_action: { action_type: string; count: number }[];
    by_entity: { entity_name: string; count: number }[];
    activity_by_day: { day: string; count: number }[];
    top_users: { user_email: string; user_name: string; count: number }[];
}

interface AuditLogState {
    logs: AuditLog[];
    stats: AuditLogStats | null;
    currentLog: AuditLog | null;
    loading: boolean;
    error: string | null;
}

const initialState: AuditLogState = {
    logs: [],
    stats: null,
    currentLog: null,
    loading: false,
    error: null,
};

export const fetchAuditLogs = createAsyncThunk(
    'auditLogs/fetchAll',
    async (params: Record<string, string> | undefined, { rejectWithValue }) => {
        try {
            const response = await api.get(API_URLS.auditLogs, { params });
            return response.data?.results || response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to fetch audit logs');
        }
    }
);

export const fetchAuditLogStats = createAsyncThunk(
    'auditLogs/fetchStats',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get(API_URLS.auditLogStats);
            return response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to fetch stats');
        }
    }
);

export const fetchAuditLogById = createAsyncThunk(
    'auditLogs/fetchById',
    async (id: string, { rejectWithValue }) => {
        try {
            const response = await api.get(API_URLS.auditLogDetail(id));
            return response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to fetch audit log');
        }
    }
);

const auditLogSlice = createSlice({
    name: 'auditLogs',
    initialState,
    reducers: {
        resetAuditLogs(state) {
            state.logs = [];
            state.stats = null;
            state.currentLog = null;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAuditLogs.pending, (state) => { state.loading = true; })
            .addCase(fetchAuditLogs.fulfilled, (state, action) => {
                state.loading = false;
                state.logs = action.payload;
            })
            .addCase(fetchAuditLogs.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(fetchAuditLogStats.fulfilled, (state, action) => {
                state.stats = action.payload;
            })
            .addCase(fetchAuditLogById.fulfilled, (state, action) => {
                state.currentLog = action.payload;
            });
    },
});

export const { resetAuditLogs } = auditLogSlice.actions;
export default auditLogSlice.reducer;
