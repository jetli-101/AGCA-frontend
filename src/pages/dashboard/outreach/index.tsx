import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchCampaigns, fetchCampaignStats, fetchMessages, fetchTemplates,
    createCampaign, updateCampaign, deleteCampaign, createMessage, deleteMessage,
    Campaign, OutreachMessage, EmailTemplate,
} from '@/redux/slices/outreachSlice';
import { fetchLeads } from '@/redux/slices/leadsSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import Breadcrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconTrash,
    IconSend, IconMail, IconMailOpened, IconMessage,
    IconBrandLinkedin, IconPhone, IconCheck,
    IconPlayerPlay, IconPlayerPause,
} from '@tabler/icons-react';

const STATUS_COLORS: Record<string, string> = {
    draft: 'text-gray-500',
    scheduled: 'text-blue-600',
    active: 'text-green-600',
    paused: 'text-yellow-600',
    completed: 'text-emerald-600',
    cancelled: 'text-red-600',
};

const MSG_STATUS_COLORS: Record<string, string> = {
    draft: 'text-gray-500',
    queued: 'text-blue-500',
    sent: 'text-blue-600',
    delivered: 'text-indigo-600',
    opened: 'text-green-600',
    replied: 'text-emerald-600',
    bounced: 'text-red-600',
    failed: 'text-red-500',
};

const TYPE_OPTIONS = [
    { value: 'email', label: 'Email' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'phone', label: 'Phone' },
    { value: 'multi_channel', label: 'Multi-Channel' },
];

const STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'active', label: 'Active' },
    { value: 'paused', label: 'Paused' },
    { value: 'completed', label: 'Completed' },
];

const CHANNEL_OPTIONS = [
    { value: 'email', label: 'Email' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'phone', label: 'Phone' },
    { value: 'sms', label: 'SMS' },
];

