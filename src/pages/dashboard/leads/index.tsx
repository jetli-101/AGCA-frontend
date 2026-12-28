import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchLeads, fetchLeadSources, fetchLeadTags, fetchLeadStats,
    createLead, updateLead, deleteLead, convertLead, markLeadLost,
    Lead,
} from '@/redux/slices/leadsSlice';
import { fetchAllUsers } from '@/redux/slices/userSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconTrash,
    IconUsers, IconTarget, IconTrendingUp, IconCurrencyDollar,
    IconStar, IconCalendarEvent, IconCheck, IconX,
    IconBriefcase, IconWorld, IconBuilding, IconMail,
} from '@tabler/icons-react';

const STATUS_COLORS: Record<string, string> = {
    new: 'text-blue-600',
    contacted: 'text-yellow-600',
    qualified: 'text-green-600',
    unqualified: 'text-gray-500',
    nurturing: 'text-purple-600',
    converted: 'text-emerald-600',
    lost: 'text-red-600',
};

const PRIORITY_COLORS: Record<string, string> = {
    low: 'text-gray-500',
    medium: 'text-blue-600',
    high: 'text-orange-600',
    urgent: 'text-red-600',
};

const STATUS_OPTIONS = [
    { value: 'new', label: 'New' },
    { value: 'contacted', label: 'Contacted' },
    { value: 'qualified', label: 'Qualified' },
    { value: 'unqualified', label: 'Unqualified' },
    { value: 'nurturing', label: 'Nurturing' },
    { value: 'converted', label: 'Converted' },
    { value: 'lost', label: 'Lost' },
];

const PRIORITY_OPTIONS = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' },
];

const COMPANY_SIZE_OPTIONS = [
    { value: '1-10', label: '1-10' },
    { value: '11-50', label: '11-50' },
    { value: '50-100', label: '50-100' },
    { value: '100-200', label: '100-200' },
    { value: '200-500', label: '200-500' },
    { value: '500-1000', label: '500-1000' },
    { value: '1000-5000', label: '1,000-5,000' },
    { value: '5000+', label: '5,000+' },
];

const emptyForm = {
    first_name: '', last_name: '', email: '', phone: '', job_title: '', linkedin_url: '',
    company_name: '', company_website: '', company_size: '', industry: '', country: '', city: '',
    status: 'new', priority: 'medium', score: 0, source: '', assigned_to: '',
    estimated_value: 0, currency: 'USD', notes: '', next_follow_up: '',
    tag_ids: [] as string[],
};

