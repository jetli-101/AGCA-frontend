import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

export interface EmailTemplate {
    id: string;
    name: string;
    subject: string;
    body: string;
    category: string;
    is_active: boolean;
    created_by: string | null;
    created_by_name: string | null;
    created_at: string;
    updated_at: string;
}

export interface Campaign {
    id: string;
    name: string;
    description: string;
    campaign_type: string;
    status: string;
    template: string | null;
    template_name: string | null;
    message_count: number;
    lead_count: number;
    scheduled_at: string | null;
    started_at: string | null;
    completed_at: string | null;
    created_by: string | null;
    created_by_name: string | null;
    created_at: string;
    updated_at: string;
}

export interface OutreachMessage {
    id: string;
    campaign: string | null;
    campaign_name: string | null;
    lead: string | null;
    lead_name: string | null;
    company: string | null;
    company_name: string | null;
    channel: string;
    status: string;
    subject: string;
    body: string;
    recipient_email: string;
    recipient_name: string;
    sent_at: string | null;
    opened_at: string | null;
    replied_at: string | null;
    sent_by: string | null;
    sent_by_name: string | null;
    created_at: string;
    updated_at: string;
}

export interface FollowUp {
    id: string;
    lead: string | null;
    lead_name: string | null;
    company: string | null;
    company_name: string | null;
    message: string | null;
    follow_up_type: string;
    status: string;
    subject: string;
    notes: string;
    due_date: string;
    completed_at: string | null;
    assigned_to: string | null;
    assigned_to_name: string | null;
    created_by: string | null;
    created_at: string;
    updated_at: string;
}

export interface CampaignStats {
    total_campaigns: number;
    active: number;
    draft: number;
    completed: number;
    total_sent: number;
    total_opened: number;
    total_replied: number;
    total_bounced: number;
    open_rate: number;
    reply_rate: number;
    by_type: { type: string; count: number }[];
    by_status: { status: string; count: number }[];
    by_channel: { channel: string; count: number }[];
}

export interface FollowUpStats {
    total: number;
    pending: number;
    completed: number;
    overdue: number;
    by_type: { type: string; count: number }[];
}

export const fetchTemplates = createAsyncThunk('outreach/fetchTemplates', async () => {
    const res = await api.get(API_URLS.outreachTemplates);
    return res.data;
});

export const createTemplate = createAsyncThunk('outreach/createTemplate', async (data: Partial<EmailTemplate>) => {
    const res = await api.post(API_URLS.outreachTemplates, data);
    return res.data;
});

export const updateTemplate = createAsyncThunk('outreach/updateTemplate', async ({ id, data }: { id: string; data: Partial<EmailTemplate> }) => {
    const res = await api.patch(API_URLS.outreachTemplateDetail(id), data);
    return res.data;
});

export const deleteTemplate = createAsyncThunk('outreach/deleteTemplate', async (id: string) => {
    await api.delete(API_URLS.outreachTemplateDetail(id));
    return id;
});

export const fetchCampaigns = createAsyncThunk('outreach/fetchCampaigns', async () => {
    const res = await api.get(API_URLS.outreachCampaigns);
    return res.data;
});

export const fetchCampaignById = createAsyncThunk('outreach/fetchCampaignById', async (id: string) => {
    const res = await api.get(API_URLS.outreachCampaignDetail(id));
    return res.data;
});

export const createCampaign = createAsyncThunk('outreach/createCampaign', async (data: any) => {
    const res = await api.post(API_URLS.outreachCampaigns, data);
    return res.data;
});

export const updateCampaign = createAsyncThunk('outreach/updateCampaign', async ({ id, data }: { id: string; data: any }) => {
    const res = await api.patch(API_URLS.outreachCampaignDetail(id), data);
    return res.data;
});

export const deleteCampaign = createAsyncThunk('outreach/deleteCampaign', async (id: string) => {
    await api.delete(API_URLS.outreachCampaignDetail(id));
    return id;
});

export const fetchCampaignStats = createAsyncThunk('outreach/fetchCampaignStats', async () => {
    const res = await api.get(API_URLS.outreachCampaignStats);
    return res.data;
});

export const fetchMessages = createAsyncThunk('outreach/fetchMessages', async () => {
    const res = await api.get(API_URLS.outreachMessages);
    return res.data;
});

export const createMessage = createAsyncThunk('outreach/createMessage', async (data: any) => {
    const res = await api.post(API_URLS.outreachMessages, data);
    return res.data;
});

export const deleteMessage = createAsyncThunk('outreach/deleteMessage', async (id: string) => {
    await api.delete(API_URLS.outreachMessageDetail(id));
    return id;
});

export const fetchFollowUps = createAsyncThunk('outreach/fetchFollowUps', async () => {
    const res = await api.get(API_URLS.outreachFollowUps);
    return res.data;
});

export const createFollowUp = createAsyncThunk('outreach/createFollowUp', async (data: any) => {
    const res = await api.post(API_URLS.outreachFollowUps, data);
    return res.data;
});

export const completeFollowUp = createAsyncThunk('outreach/completeFollowUp', async (id: string) => {
    const res = await api.post(API_URLS.outreachFollowUpComplete(id));
    return res.data;
});

export const deleteFollowUp = createAsyncThunk('outreach/deleteFollowUp', async (id: string) => {
    await api.delete(API_URLS.outreachFollowUpDetail(id));
    return id;
});

export const fetchFollowUpStats = createAsyncThunk('outreach/fetchFollowUpStats', async () => {
    const res = await api.get(API_URLS.outreachFollowUpStats);
    return res.data;
});

interface OutreachState {
    templates: EmailTemplate[];
    campaigns: Campaign[];
    currentCampaign: Campaign | null;
    messages: OutreachMessage[];
    followUps: FollowUp[];
    campaignStats: CampaignStats | null;
    followUpStats: FollowUpStats | null;
    loading: boolean;
    statsLoading: boolean;
    error: string | null;
}

const initialState: OutreachState = {
    templates: [],
    campaigns: [],
    currentCampaign: null,
    messages: [],
    followUps: [],
    campaignStats: null,
    followUpStats: null,
    loading: false,
    statsLoading: false,
    error: null,
};

const outreachSlice = createSlice({
    name: 'outreach',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchTemplates.fulfilled, (state, action) => { state.templates = action.payload.results ?? action.payload; })
            .addCase(createTemplate.fulfilled, (state, action) => { state.templates.unshift(action.payload); })
            .addCase(deleteTemplate.fulfilled, (state, action) => { state.templates = state.templates.filter((t) => t.id !== action.payload); })
            .addCase(fetchCampaigns.pending, (state) => { state.loading = true; })
            .addCase(fetchCampaigns.fulfilled, (state, action) => {
                state.loading = false;
                state.campaigns = action.payload.results ?? action.payload;
            })
            .addCase(fetchCampaigns.rejected, (state, action) => { state.loading = false; state.error = action.error.message || null; })
            .addCase(fetchCampaignById.fulfilled, (state, action) => { state.currentCampaign = action.payload; })
            .addCase(createCampaign.fulfilled, (state, action) => { state.campaigns.unshift(action.payload); })
            .addCase(updateCampaign.fulfilled, (state, action) => {
                const idx = state.campaigns.findIndex((c) => c.id === action.payload.id);
                if (idx >= 0) state.campaigns[idx] = action.payload;
            })
            .addCase(deleteCampaign.fulfilled, (state, action) => { state.campaigns = state.campaigns.filter((c) => c.id !== action.payload); })
            .addCase(fetchCampaignStats.pending, (state) => { state.statsLoading = true; })
            .addCase(fetchCampaignStats.fulfilled, (state, action) => { state.statsLoading = false; state.campaignStats = action.payload; })
            .addCase(fetchCampaignStats.rejected, (state) => { state.statsLoading = false; })
            .addCase(fetchMessages.fulfilled, (state, action) => { state.messages = action.payload.results ?? action.payload; })
            .addCase(createMessage.fulfilled, (state, action) => { state.messages.unshift(action.payload); })
            .addCase(deleteMessage.fulfilled, (state, action) => { state.messages = state.messages.filter((m) => m.id !== action.payload); })
            .addCase(fetchFollowUps.fulfilled, (state, action) => { state.followUps = action.payload.results ?? action.payload; })
            .addCase(createFollowUp.fulfilled, (state, action) => { state.followUps.unshift(action.payload); })
            .addCase(completeFollowUp.fulfilled, (state, action) => {
                const idx = state.followUps.findIndex((f) => f.id === action.payload.id);
                if (idx >= 0) state.followUps[idx] = action.payload;
            })
            .addCase(deleteFollowUp.fulfilled, (state, action) => { state.followUps = state.followUps.filter((f) => f.id !== action.payload); })
            .addCase(fetchFollowUpStats.fulfilled, (state, action) => { state.followUpStats = action.payload; });
    },
});

export default outreachSlice.reducer;
