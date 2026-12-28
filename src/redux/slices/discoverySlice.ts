import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

export interface DiscoveredBusiness {
    id: string;
    name: string;
    website: string;
    industry: string;
    country: string;
    city: string;
    description: string;
    status: string;
    business_size: string;
    has_website: boolean;
    website_quality: string;
    has_ecommerce: boolean;
    has_booking: boolean;
    has_mobile_app: boolean;
    social_media_only: boolean;
    discovery_source: string;
    source_url: string;
    discovery_method: string;
    opportunity_score: number;
    opportunity_summary: string;
    technology_gaps: string[];
    recommended_services: string[];
    contact_name: string;
    contact_email: string;
    contact_phone: string;
    contact_role: string;
    discovered_by_agent: boolean;
    agent_name: string;
    signal_count: number;
    buying_signals?: any[];
    website_analysis?: any;
    created_by: string | null;
    created_by_name: string | null;
    created_at: string;
    updated_at: string;
}

export interface DiscoveryStats {
    total: number;
    new: number;
    qualified: number;
    converted: number;
    avg_opportunity_score: number;
    no_website: number;
    poor_website: number;
    social_only: number;
    total_signals: number;
    high_confidence_signals: number;
    by_country: { country: string; count: number }[];
    by_industry: { industry: string; count: number }[];
    by_status: { status: string; count: number }[];
}

interface DiscoveryState {
    businesses: DiscoveredBusiness[];
    business: DiscoveredBusiness | null;
    stats: DiscoveryStats | null;
    loading: boolean;
    error: string | null;
    total: number;
}

const initialState: DiscoveryState = {
    businesses: [],
    business: null,
    stats: null,
    loading: false,
    error: null,
    total: 0,
};

export const fetchDiscoveries = createAsyncThunk('discovery/fetchAll', async (params?: Record<string, any>) => {
    const response = await api.get(API_URLS.discoveredBusinesses, { params });
    return response.data;
});

export const fetchDiscoveryById = createAsyncThunk('discovery/fetchById', async (id: string) => {
    const response = await api.get(API_URLS.discoveredBusinessDetail(id));
    return response.data;
});

export const fetchDiscoveryStats = createAsyncThunk('discovery/fetchStats', async () => {
    const response = await api.get(API_URLS.discoveredBusinessStats);
    return response.data;
});

export const createDiscovery = createAsyncThunk('discovery/create', async (data: Record<string, any>) => {
    const response = await api.post(API_URLS.discoveredBusinesses, data);
    return response.data;
});

export const updateDiscovery = createAsyncThunk('discovery/update', async ({ id, data }: { id: string; data: Record<string, any> }) => {
    const response = await api.put(API_URLS.discoveredBusinessDetail(id), data);
    return response.data;
});

export const deleteDiscovery = createAsyncThunk('discovery/delete', async (id: string) => {
    await api.delete(API_URLS.discoveredBusinessDetail(id));
    return id;
});

const discoverySlice = createSlice({
    name: 'discovery',
    initialState,
    reducers: {
        clearDiscovery: (state) => { state.business = null; },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchDiscoveries.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchDiscoveries.fulfilled, (state, action) => {
                state.loading = false;
                state.businesses = action.payload.results || action.payload;
                state.total = action.payload.count || (action.payload.results || action.payload).length;
            })
            .addCase(fetchDiscoveries.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Failed'; })
            .addCase(fetchDiscoveryById.fulfilled, (state, action) => { state.business = action.payload; })
            .addCase(fetchDiscoveryStats.fulfilled, (state, action) => { state.stats = action.payload; })
            .addCase(createDiscovery.fulfilled, (state, action) => { state.businesses.unshift(action.payload); state.total += 1; })
            .addCase(updateDiscovery.fulfilled, (state, action) => {
                const idx = state.businesses.findIndex((b) => b.id === action.payload.id);
                if (idx !== -1) state.businesses[idx] = action.payload;
            })
            .addCase(deleteDiscovery.fulfilled, (state, action) => {
                state.businesses = state.businesses.filter((b) => b.id !== action.payload);
                state.total -= 1;
            });
    },
});

export const { clearDiscovery } = discoverySlice.actions;
export default discoverySlice.reducer;
