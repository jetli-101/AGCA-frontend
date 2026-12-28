import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

export interface PipelineStage {
    id: string;
    name: string;
    text_id: string;
    order: number;
    probability: number;
    color: string;
    description: string;
    is_active: boolean;
    is_won: boolean;
    is_lost: boolean;
    deal_count: number;
    total_value: number;
    created_at: string;
    updated_at: string;
}

export interface Deal {
    id: string;
    title: string;
    description: string;
    lead: string | null;
    lead_name: string | null;
    company: string | null;
    company_name: string | null;
    stage: string;
    stage_name: string;
    stage_color: string;
    value: number;
    currency: string;
    weighted_value: number;
    priority: string;
    probability: number;
    expected_close_date: string | null;
    actual_close_date: string | null;
    lost_reason: string;
    owner: string | null;
    owner_name: string | null;
    source: string;
    activities?: any[];
    created_by: string | null;
    created_by_name: string | null;
    updated_by: string | null;
    updated_by_name: string | null;
    created_at: string;
    updated_at: string;
}

export interface DealStats {
    total: number;
    total_value: number;
    weighted_value: number;
    avg_value: number;
    won: number;
    lost: number;
    open_count: number;
    open_value: number;
    win_rate: number;
    overdue: number;
    by_stage: { stage: string; color: string; count: number; total: number }[];
    by_priority: { priority: string; count: number; total: number }[];
    by_month: { month: string; count: number; total: number }[];
}

export interface BoardColumn {
    stage: PipelineStage;
    deals: Deal[];
}

export const fetchStages = createAsyncThunk('pipeline/fetchStages', async () => {
    const res = await api.get(API_URLS.pipelineStages);
    return res.data;
});

export const fetchDeals = createAsyncThunk('pipeline/fetchDeals', async () => {
    const res = await api.get(API_URLS.deals);
    return res.data;
});

export const fetchDealById = createAsyncThunk('pipeline/fetchDealById', async (id: string) => {
    const res = await api.get(API_URLS.dealDetail(id));
    return res.data;
});

