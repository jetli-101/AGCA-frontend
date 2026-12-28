import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

export interface LeadTag {
    id: string;
    name: string;
    color: string;
}

export interface Lead {
    id: string;
    first_name: string;
    last_name: string;
    full_name: string;
    email: string;
    phone: string;
    job_title: string;
    linkedin_url: string;
    company_name: string;
    company_website: string;
    company_size: string;
    industry: string;
    country: string;
    city: string;
    status: string;
    priority: string;
    score: number;
    source: string | null;
    source_name: string | null;
    assigned_to: string | null;
    assigned_to_name: string | null;
    tags: LeadTag[];
    estimated_value: number;
    currency: string;
    converted_at: string | null;
    lost_reason: string;
    notes: string;
    last_contacted_at: string | null;
    next_follow_up: string | null;
    activities?: any[];
    created_by_name?: string;
    updated_by_name?: string;
    created_at: string;
    updated_at: string;
}

export interface LeadSource {
    id: string;
    name: string;
    text_id: string;
    description: string;
    is_active: boolean;
    lead_count: number;
}

export interface LeadStats {
    total: number;
    new: number;
    qualified: number;
    converted: number;
    lost: number;
    this_month: number;
    total_value: number;
    avg_score: number;
    conversion_rate: number;
    unassigned: number;
    overdue_follow_ups: number;
    by_status: { status: string; count: number }[];
    by_priority: { priority: string; count: number }[];
    by_source: { name: string; count: number }[];
    by_industry: { industry: string; count: number }[];
    by_country: { country: string; count: number }[];
    leads_by_month: { month: string; count: number }[];
    leads_by_day: { day: string; count: number }[];
    top_assignees: { name: string; email: string; count: number }[];
}

interface LeadsState {
    leads: Lead[];
    currentLead: Lead | null;
    sources: LeadSource[];
    tags: LeadTag[];
    stats: LeadStats | null;
    loading: boolean;
    statsLoading: boolean;
    error: string | null;
}

const initialState: LeadsState = {
    leads: [],
    currentLead: null,
    sources: [],
    tags: [],
    stats: null,
    loading: false,
    statsLoading: false,
    error: null,
};

export const fetchLeads = createAsyncThunk('leads/fetchAll', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get(API_URLS.leads);
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to fetch leads');
    }
});

export const fetchLeadById = createAsyncThunk('leads/fetchById', async (id: string, { rejectWithValue }) => {
    try {
        const response = await api.get(API_URLS.leadDetail(id));
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to fetch lead');
    }
});

export const fetchLeadStats = createAsyncThunk('leads/fetchStats', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get(API_URLS.leadStats);
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to fetch stats');
    }
});

export const fetchLeadSources = createAsyncThunk('leads/fetchSources', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get(API_URLS.leadSources);
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to fetch sources');
    }
});

export const fetchLeadTags = createAsyncThunk('leads/fetchTags', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get(API_URLS.leadTags);
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to fetch tags');
    }
});

export const createLead = createAsyncThunk('leads/create', async (data: any, { rejectWithValue }) => {
    try {
        const response = await api.post(API_URLS.leads, data);
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to create lead');
    }
});

export const updateLead = createAsyncThunk('leads/update', async ({ id, data }: { id: string; data: any }, { rejectWithValue }) => {
    try {
        const response = await api.patch(API_URLS.leadDetail(id), data);
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to update lead');
    }
});

export const deleteLead = createAsyncThunk('leads/delete', async (id: string, { rejectWithValue }) => {
    try {
        await api.delete(API_URLS.leadDetail(id));
        return id;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to delete lead');
    }
});

export const convertLead = createAsyncThunk('leads/convert', async (id: string, { rejectWithValue }) => {
    try {
        const response = await api.post(API_URLS.leadConvert(id));
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to convert lead');
    }
});

export const markLeadLost = createAsyncThunk('leads/markLost', async ({ id, reason }: { id: string; reason: string }, { rejectWithValue }) => {
    try {
        const response = await api.post(API_URLS.leadMarkLost(id), { reason });
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to mark lead as lost');
    }
});

const leadsSlice = createSlice({
    name: 'leads',
    initialState,
    reducers: {
        clearCurrentLead(state) {
            state.currentLead = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchLeads.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchLeads.fulfilled, (state, action) => {
                state.loading = false;
                state.leads = action.payload.results || action.payload;
            })
            .addCase(fetchLeads.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

            .addCase(fetchLeadById.fulfilled, (state, action) => { state.currentLead = action.payload; })

            .addCase(fetchLeadStats.pending, (state) => { state.statsLoading = true; })
            .addCase(fetchLeadStats.fulfilled, (state, action) => { state.statsLoading = false; state.stats = action.payload; })
            .addCase(fetchLeadStats.rejected, (state) => { state.statsLoading = false; })

            .addCase(fetchLeadSources.fulfilled, (state, action) => { state.sources = action.payload; })
            .addCase(fetchLeadTags.fulfilled, (state, action) => { state.tags = action.payload; })

            .addCase(createLead.fulfilled, (state, action) => { state.leads.unshift(action.payload); })
            .addCase(updateLead.fulfilled, (state, action) => {
                const idx = state.leads.findIndex((l) => l.id === action.payload.id);
                if (idx !== -1) state.leads[idx] = action.payload;
                if (state.currentLead?.id === action.payload.id) state.currentLead = action.payload;
            })
            .addCase(deleteLead.fulfilled, (state, action) => {
                state.leads = state.leads.filter((l) => l.id !== action.payload);
            })
            .addCase(convertLead.fulfilled, (state, action) => {
                const idx = state.leads.findIndex((l) => l.id === action.payload.id);
                if (idx !== -1) state.leads[idx] = action.payload;
            })
            .addCase(markLeadLost.fulfilled, (state, action) => {
                const idx = state.leads.findIndex((l) => l.id === action.payload.id);
                if (idx !== -1) state.leads[idx] = action.payload;
            });
    },
});

export const { clearCurrentLead } = leadsSlice.actions;
export default leadsSlice.reducer;
