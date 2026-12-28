import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

export interface Client {
    id: string;
    company: string;
    company_name: string;
    company_detail?: {
        id: string;
        name: string;
        industry: string;
        size: string;
        website: string;
        country: string;
    };
    status: string;
    tier: string;
    contract_value: string;
    currency: string;
    contract_start: string | null;
    contract_end: string | null;
    billing_cycle: string;
    primary_contact_name: string;
    primary_contact_email: string;
    primary_contact_phone: string;
    health_score: number;
    last_interaction: string | null;
    notes: string;
    account_manager: string | null;
    account_manager_name: string | null;
    created_by: string | null;
    created_by_name: string | null;
    updated_by: string | null;
    created_at: string;
    updated_at: string;
    deals?: any[];
}

export interface ClientStats {
    total: number;
    active: number;
    onboarding: number;
    at_risk: number;
    churned: number;
    total_contract_value: number;
    avg_health_score: number;
    expiring_soon: number;
    by_tier: { tier: string; count: number; total: number }[];
    by_status: { status: string; count: number }[];
}

interface ClientState {
    clients: Client[];
    client: Client | null;
    stats: ClientStats | null;
    loading: boolean;
    error: string | null;
    total: number;
}

const initialState: ClientState = {
    clients: [],
    client: null,
    stats: null,
    loading: false,
    error: null,
    total: 0,
};

export const fetchClients = createAsyncThunk('clients/fetchClients', async (params?: Record<string, any>) => {
    const response = await api.get(API_URLS.clients, { params });
    return response.data;
});

export const fetchClientById = createAsyncThunk('clients/fetchClientById', async (id: string) => {
    const response = await api.get(API_URLS.clientDetail(id));
    return response.data;
});

export const fetchClientStats = createAsyncThunk('clients/fetchClientStats', async () => {
    const response = await api.get(API_URLS.clientStats);
    return response.data;
});

export const createClient = createAsyncThunk('clients/createClient', async (data: Record<string, any>) => {
    const response = await api.post(API_URLS.clients, data);
    return response.data;
});

export const updateClient = createAsyncThunk('clients/updateClient', async ({ id, data }: { id: string; data: Record<string, any> }) => {
    const response = await api.put(API_URLS.clientDetail(id), data);
    return response.data;
});

export const deleteClient = createAsyncThunk('clients/deleteClient', async (id: string) => {
    await api.delete(API_URLS.clientDetail(id));
    return id;
});

const clientSlice = createSlice({
    name: 'clients',
    initialState,
    reducers: {
        clearClientError: (state) => {
            state.error = null;
        },
        clearClient: (state) => {
            state.client = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchClients.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchClients.fulfilled, (state, action) => {
                state.loading = false;
                state.clients = action.payload.results || action.payload;
                state.total = action.payload.count || (action.payload.results || action.payload).length;
            })
            .addCase(fetchClients.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Failed to fetch clients'; })
            .addCase(fetchClientById.pending, (state) => { state.loading = true; })
            .addCase(fetchClientById.fulfilled, (state, action) => { state.loading = false; state.client = action.payload; })
            .addCase(fetchClientById.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Failed to fetch client'; })
            .addCase(fetchClientStats.fulfilled, (state, action) => { state.stats = action.payload; })
            .addCase(createClient.fulfilled, (state, action) => { state.clients.unshift(action.payload); state.total += 1; })
            .addCase(updateClient.fulfilled, (state, action) => {
                const idx = state.clients.findIndex((c) => c.id === action.payload.id);
                if (idx !== -1) state.clients[idx] = action.payload;
                if (state.client?.id === action.payload.id) state.client = action.payload;
            })
            .addCase(deleteClient.fulfilled, (state, action) => {
                state.clients = state.clients.filter((c) => c.id !== action.payload);
                state.total -= 1;
            });
    },
});

export const { clearClientError, clearClient } = clientSlice.actions;
export default clientSlice.reducer;
