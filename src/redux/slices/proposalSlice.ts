import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

export interface Proposal {
    id: string;
    title: string;
    lead: string | null;
    lead_name: string | null;
    company: string | null;
    company_name: string | null;
    client: string | null;
    client_name: string | null;
    proposal_type: string;
    status: string;
    client_background: string;
    business_problem: string;
    proposed_solution: string;
    recommended_technology: string;
    functional_requirements: string;
    key_features: string;
    implementation_phases: string;
    business_benefits: string;
    complexity: string;
    estimated_timeline: string;
    estimated_value: string | null;
    currency: string;
    assumptions: string;
    notes: string;
    sent_at: string | null;
    accepted_at: string | null;
    rejected_at: string | null;
    expires_at: string | null;
    generated_by_agent: boolean;
    approved_by: string | null;
    approved_by_name: string | null;
    created_by: string | null;
    created_by_name: string | null;
    updated_by: string | null;
    created_at: string;
    updated_at: string;
}

export interface ProposalStats {
    total: number;
    draft: number;
    pending_review: number;
    approved: number;
    sent: number;
    accepted: number;
    rejected: number;
    total_value: number;
    accepted_value: number;
    by_type: { type: string; count: number }[];
}

interface ProposalState {
    proposals: Proposal[];
    proposal: Proposal | null;
    stats: ProposalStats | null;
    loading: boolean;
    error: string | null;
    total: number;
}

const initialState: ProposalState = {
    proposals: [],
    proposal: null,
    stats: null,
    loading: false,
    error: null,
    total: 0,
};

export const fetchProposals = createAsyncThunk('proposals/fetchAll', async (params?: Record<string, any>) => {
    const response = await api.get(API_URLS.proposals, { params });
    return response.data;
});

export const fetchProposalById = createAsyncThunk('proposals/fetchById', async (id: string) => {
    const response = await api.get(API_URLS.proposalDetail(id));
    return response.data;
});

export const fetchProposalStats = createAsyncThunk('proposals/fetchStats', async () => {
    const response = await api.get(API_URLS.proposalStats);
    return response.data;
});

export const createProposal = createAsyncThunk('proposals/create', async (data: Record<string, any>) => {
    const response = await api.post(API_URLS.proposals, data);
    return response.data;
});

export const updateProposal = createAsyncThunk('proposals/update', async ({ id, data }: { id: string; data: Record<string, any> }) => {
    const response = await api.put(API_URLS.proposalDetail(id), data);
    return response.data;
});

export const deleteProposal = createAsyncThunk('proposals/delete', async (id: string) => {
    await api.delete(API_URLS.proposalDetail(id));
    return id;
});

export const approveProposal = createAsyncThunk('proposals/approve', async (id: string) => {
    const response = await api.post(API_URLS.proposalApprove(id));
    return response.data;
});

export const sendProposal = createAsyncThunk('proposals/send', async (id: string) => {
    const response = await api.post(API_URLS.proposalSend(id));
    return response.data;
});

export const markProposalAccepted = createAsyncThunk('proposals/accept', async (id: string) => {
    const response = await api.post(API_URLS.proposalAccepted(id));
    return response.data;
});

export const markProposalRejected = createAsyncThunk('proposals/reject', async (id: string) => {
    const response = await api.post(API_URLS.proposalRejected(id));
    return response.data;
});

const proposalSlice = createSlice({
    name: 'proposals',
    initialState,
    reducers: {
        clearProposalError: (state) => { state.error = null; },
        clearProposal: (state) => { state.proposal = null; },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchProposals.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchProposals.fulfilled, (state, action) => {
                state.loading = false;
                state.proposals = action.payload.results || action.payload;
                state.total = action.payload.count || (action.payload.results || action.payload).length;
            })
            .addCase(fetchProposals.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Failed'; })
            .addCase(fetchProposalById.fulfilled, (state, action) => { state.proposal = action.payload; })
            .addCase(fetchProposalStats.fulfilled, (state, action) => { state.stats = action.payload; })
            .addCase(createProposal.fulfilled, (state, action) => { state.proposals.unshift(action.payload); state.total += 1; })
            .addCase(updateProposal.fulfilled, (state, action) => {
                const idx = state.proposals.findIndex((p) => p.id === action.payload.id);
                if (idx !== -1) state.proposals[idx] = action.payload;
            })
            .addCase(deleteProposal.fulfilled, (state, action) => {
                state.proposals = state.proposals.filter((p) => p.id !== action.payload);
                state.total -= 1;
            });
        for (const thunk of [approveProposal, sendProposal, markProposalAccepted, markProposalRejected]) {
            builder.addCase(thunk.fulfilled, (state, action) => {
                const idx = state.proposals.findIndex((p) => p.id === action.payload.id);
                if (idx !== -1) state.proposals[idx] = action.payload;
            });
        }
    },
});

export const { clearProposalError, clearProposal } = proposalSlice.actions;
export default proposalSlice.reducer;
