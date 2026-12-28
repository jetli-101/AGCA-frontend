import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchDeals, fetchStages, fetchDealStats, fetchDealBoard,
    createDeal, updateDeal, deleteDeal, moveDealStage,
    Deal, PipelineStage, BoardColumn,
} from '@/redux/slices/pipelineSlice';
import { fetchCompanies } from '@/redux/slices/companySlice';
import { fetchAllUsers } from '@/redux/slices/userSlice';
import { fetchLeads } from '@/redux/slices/leadsSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import Breadcrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconTrash,
    IconCurrencyDollar, IconTarget, IconTrendingUp,
    IconCheck, IconBriefcase, IconArrowRight,
    IconLayoutKanban, IconList,
} from '@tabler/icons-react';

const PRIORITY_COLORS: Record<string, string> = {
    low: 'text-gray-500',
    medium: 'text-blue-600',
    high: 'text-orange-600',
    urgent: 'text-red-600',
};

const PRIORITY_OPTIONS = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' },
];

const CURRENCY_OPTIONS = ['USD','EUR','GBP','UGX','KES','NGN','ZAR','AED','INR','CAD','AUD'].map((c) => ({ value: c, label: c }));

