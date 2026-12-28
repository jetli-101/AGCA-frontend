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

export const fetchDealStats = createAsyncThunk('pipeline/fetchDealStats', async () => {
    const res = await api.get(API_URLS.dealStats);
    return res.data;
});

export const fetchDealBoard = createAsyncThunk('pipeline/fetchDealBoard', async () => {
    const res = await api.get(API_URLS.dealBoard);
    return res.data;
});

export const createDeal = createAsyncThunk('pipeline/createDeal', async (data: Partial<Deal>) => {
    const res = await api.post(API_URLS.deals, data);
    return res.data;
});

export const updateDeal = createAsyncThunk('pipeline/updateDeal', async ({ id, data }: { id: string; data: Partial<Deal> }) => {
    const res = await api.patch(API_URLS.dealDetail(id), data);
    return res.data;
});

export const deleteDeal = createAsyncThunk('pipeline/deleteDeal', async (id: string) => {
    await api.delete(API_URLS.dealDetail(id));
    return id;
});

export const moveDealStage = createAsyncThunk('pipeline/moveDealStage', async ({ id, stageId }: { id: string; stageId: string }) => {
    const res = await api.post(API_URLS.dealMoveStage(id), { stage_id: stageId });
    return res.data;
});

interface PipelineState {
    stages: PipelineStage[];
    deals: Deal[];
    currentDeal: Deal | null;
    stats: DealStats | null;
    board: BoardColumn[];
    loading: boolean;
    statsLoading: boolean;
    boardLoading: boolean;
    error: string | null;
}

const initialState: PipelineState = {
    stages: [],
    deals: [],
    currentDeal: null,
    stats: null,
    board: [],
    loading: false,
    statsLoading: false,
    boardLoading: false,
    error: null,
};

const pipelineSlice = createSlice({
    name: 'pipeline',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchStages.fulfilled, (state, action) => { state.stages = action.payload; })
            .addCase(fetchDeals.pending, (state) => { state.loading = true; })
            .addCase(fetchDeals.fulfilled, (state, action) => {
                state.loading = false;
                state.deals = action.payload.results ?? action.payload;
            })
            .addCase(fetchDeals.rejected, (state, action) => { state.loading = false; state.error = action.error.message || null; })
            .addCase(fetchDealById.fulfilled, (state, action) => { state.currentDeal = action.payload; })
            .addCase(fetchDealStats.pending, (state) => { state.statsLoading = true; })
            .addCase(fetchDealStats.fulfilled, (state, action) => { state.statsLoading = false; state.stats = action.payload; })
            .addCase(fetchDealStats.rejected, (state) => { state.statsLoading = false; })
            .addCase(fetchDealBoard.pending, (state) => { state.boardLoading = true; })
            .addCase(fetchDealBoard.fulfilled, (state, action) => { state.boardLoading = false; state.board = action.payload; })
            .addCase(fetchDealBoard.rejected, (state) => { state.boardLoading = false; })
            .addCase(createDeal.fulfilled, (state, action) => { state.deals.unshift(action.payload); })
            .addCase(updateDeal.fulfilled, (state, action) => {
                const idx = state.deals.findIndex((d) => d.id === action.payload.id);
                if (idx >= 0) state.deals[idx] = action.payload;
            })
            .addCase(deleteDeal.fulfilled, (state, action) => {
                state.deals = state.deals.filter((d) => d.id !== action.payload);
            })
            .addCase(moveDealStage.fulfilled, (state, action) => {
                const idx = state.deals.findIndex((d) => d.id === action.payload.id);
                if (idx >= 0) state.deals[idx] = action.payload;
            });
    },
});

export default pipelineSlice.reducer;
