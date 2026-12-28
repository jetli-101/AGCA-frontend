import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchFollowUps, fetchFollowUpStats, createFollowUp, completeFollowUp, deleteFollowUp,
    FollowUp,
} from '@/redux/slices/outreachSlice';
import { fetchLeads } from '@/redux/slices/leadsSlice';
import { fetchCompanies } from '@/redux/slices/companySlice';
import { fetchAllUsers } from '@/redux/slices/userSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import Breadcrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEye, IconTrash, IconCheck,
    IconCalendarEvent, IconClock, IconAlertTriangle,
    IconMail, IconPhone, IconUsers, IconBrandLinkedin,
} from '@tabler/icons-react';

const STATUS_COLORS: Record<string, string> = {
    pending: 'text-blue-600',
    completed: 'text-emerald-600',
    skipped: 'text-gray-500',
    overdue: 'text-red-600',
};

const TYPE_OPTIONS = [
    { value: 'email', label: 'Email' },
    { value: 'call', label: 'Call' },
    { value: 'meeting', label: 'Meeting' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'task', label: 'Task' },
];

