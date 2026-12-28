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

