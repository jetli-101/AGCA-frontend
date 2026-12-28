import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchClients, fetchClientStats, createClient, updateClient, deleteClient,
    Client,
} from '@/redux/slices/clientSlice';
import { fetchCompanies } from '@/redux/slices/companySlice';
import { fetchAllUsers } from '@/redux/slices/userSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconTrash,
    IconUsers, IconCurrencyDollar, IconHeartbeat, IconCalendarEvent,
    IconShieldCheck, IconAlertTriangle, IconUserPlus, IconBriefcase,
    IconMail, IconPhone, IconWorld, IconBuilding,
} from '@tabler/icons-react';

const STATUS_COLORS: Record<string, string> = {
    active: 'text-green-600',
    onboarding: 'text-blue-600',
    at_risk: 'text-orange-600',
    churned: 'text-red-600',
    paused: 'text-gray-500',
};

const STATUS_OPTIONS = [
    { value: 'active', label: 'Active' },
    { value: 'onboarding', label: 'Onboarding' },
    { value: 'at_risk', label: 'At Risk' },
    { value: 'churned', label: 'Churned' },
    { value: 'paused', label: 'Paused' },
];

const TIER_OPTIONS = [
    { value: 'starter', label: 'Starter' },
    { value: 'professional', label: 'Professional' },
    { value: 'enterprise', label: 'Enterprise' },
    { value: 'strategic', label: 'Strategic' },
];

const BILLING_CYCLE_OPTIONS = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'annual', label: 'Annual' },
];

const CURRENCY_OPTIONS = [
    { value: 'USD', label: 'USD' },
    { value: 'EUR', label: 'EUR' },
    { value: 'GBP', label: 'GBP' },
    { value: 'UGX', label: 'UGX' },
];

const emptyForm = {
    company: '',
    status: 'onboarding',
    tier: 'starter',
    contract_value: '',
    currency: 'USD',
    contract_start: '',
    contract_end: '',
    billing_cycle: 'monthly',
    primary_contact_name: '',
    primary_contact_email: '',
    primary_contact_phone: '',
    health_score: 80,
    account_manager: '',
    notes: '',
};

