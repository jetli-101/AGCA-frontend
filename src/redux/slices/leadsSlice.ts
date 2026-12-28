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

