import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

export interface CompanyLead {
    id: string;
    full_name: string;
    email: string;
    job_title: string;
    status: string;
    priority: string;
    score: number;
    estimated_value: number;
}

export interface Company {
    id: string;
    name: string;
    website: string;
    industry: string;
    size: string;
    description: string;
    logo_url: string;
    linkedin_url: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    state: string;
    country: string;
    annual_revenue: number | null;
    currency: string;
    founded_year: number | null;
    technologies: string[];
    is_active: boolean;
    is_client: boolean;
    lead_count: number;
    total_value: number;
    leads?: CompanyLead[];
    created_by_name?: string;
    updated_by_name?: string;
    created_at: string;
    updated_at: string;
}

export interface CompanyStats {
    total: number;
    clients: number;
    prospects: number;
    total_leads: number;
    total_pipeline: number;
    by_industry: { industry: string; count: number }[];
    by_country: { country: string; count: number }[];
    by_size: { size: string; count: number }[];
    top_companies: { id: string; name: string; industry: string; lead_count: number; pipeline: number }[];
}

interface CompanyState {
    companies: Company[];
    currentCompany: Company | null;
    stats: CompanyStats | null;
    loading: boolean;
    statsLoading: boolean;
    error: string | null;
}

const initialState: CompanyState = {
    companies: [],
    currentCompany: null,
    stats: null,
    loading: false,
    statsLoading: false,
    error: null,
};

export const fetchCompanies = createAsyncThunk('companies/fetchAll', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get(API_URLS.companies);
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to fetch companies');
    }
});

export const fetchCompanyById = createAsyncThunk('companies/fetchById', async (id: string, { rejectWithValue }) => {
    try {
        const response = await api.get(API_URLS.companyDetail(id));
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to fetch company');
    }
});

export const fetchCompanyStats = createAsyncThunk('companies/fetchStats', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get(API_URLS.companyStats);
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to fetch stats');
    }
});

export const createCompany = createAsyncThunk('companies/create', async (data: any, { rejectWithValue }) => {
    try {
        const response = await api.post(API_URLS.companies, data);
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to create company');
    }
});

export const updateCompany = createAsyncThunk('companies/update', async ({ id, data }: { id: string; data: any }, { rejectWithValue }) => {
    try {
        const response = await api.patch(API_URLS.companyDetail(id), data);
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to update company');
    }
});

export const deleteCompany = createAsyncThunk('companies/delete', async (id: string, { rejectWithValue }) => {
    try {
        await api.delete(API_URLS.companyDetail(id));
        return id;
    } catch (error: any) {
        return rejectWithValue(error.response?.data || 'Failed to delete company');
    }
});

const companySlice = createSlice({
    name: 'companies',
    initialState,
    reducers: {
        clearCurrentCompany(state) {
            state.currentCompany = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCompanies.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchCompanies.fulfilled, (state, action) => {
                state.loading = false;
                state.companies = action.payload.results || action.payload;
            })
            .addCase(fetchCompanies.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

            .addCase(fetchCompanyById.fulfilled, (state, action) => { state.currentCompany = action.payload; })

            .addCase(fetchCompanyStats.pending, (state) => { state.statsLoading = true; })
            .addCase(fetchCompanyStats.fulfilled, (state, action) => { state.statsLoading = false; state.stats = action.payload; })
            .addCase(fetchCompanyStats.rejected, (state) => { state.statsLoading = false; })

            .addCase(createCompany.fulfilled, (state, action) => { state.companies.unshift(action.payload); })
            .addCase(updateCompany.fulfilled, (state, action) => {
                const idx = state.companies.findIndex((c) => c.id === action.payload.id);
                if (idx !== -1) state.companies[idx] = action.payload;
                if (state.currentCompany?.id === action.payload.id) state.currentCompany = action.payload;
            })
            .addCase(deleteCompany.fulfilled, (state, action) => {
                state.companies = state.companies.filter((c) => c.id !== action.payload);
            });
    },
});

export const { clearCurrentCompany } = companySlice.actions;
export default companySlice.reducer;
