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

export default function PipelinePage() {
    const dispatch = useDispatch<AppDispatch>();
    const { deals, stages, stats, board, loading, boardLoading } = useSelector((s: RootState) => s.pipeline);
    const { companies } = useSelector((s: RootState) => s.companies);
    const { users } = useSelector((s: RootState) => s.users);
    const { leads } = useSelector((s: RootState) => s.leads);

    const [view, setView] = useState<'list' | 'board'>('list');
    const [createOpen, setCreateOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [moveOpen, setMoveOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [selected, setSelected] = useState<Deal | null>(null);
    const [form, setForm] = useState<Record<string, any>>({});

    useEffect(() => {
        dispatch(fetchDeals());
        dispatch(fetchStages());
        dispatch(fetchDealStats());
        dispatch(fetchDealBoard());
        dispatch(fetchCompanies());
        dispatch(fetchAllUsers());
        dispatch(fetchLeads());
    }, [dispatch]);

    const stageOptions = useMemo(() => stages.filter((s) => s.is_active).map((s) => ({ value: s.id, label: s.name })), [stages]);
    const companyOptions = useMemo(() => (Array.isArray(companies) ? companies : []).map((c: any) => ({ value: c.id, label: c.name })), [companies]);
    const leadOptions = useMemo(() => (Array.isArray(leads) ? leads : []).map((l: any) => ({ value: l.id, label: l.full_name || `${l.first_name} ${l.last_name}` })), [leads]);
    const userOptions = useMemo(() => (Array.isArray(users) ? users : []).map((u: any) => ({ value: u.id, label: u.full_name || `${u.first_name} ${u.last_name}` })), [users]);

    const analytics = useMemo(() => {
        if (!stats) return { total: 0, totalValue: 0, weighted: 0, avgValue: 0, won: 0, lost: 0, openCount: 0, openValue: 0, winRate: 0, overdue: 0 };
        return {
            total: stats.total, totalValue: stats.total_value, weighted: stats.weighted_value,
            avgValue: stats.avg_value, won: stats.won, lost: stats.lost,
            openCount: stats.open_count, openValue: stats.open_value, winRate: stats.win_rate, overdue: stats.overdue,
        };
    }, [stats]);

    const formatCurrency = (v: number) => {
        if (v >= 1000000) return `$${(v / 1000000).toFixed(1)}M`;
        if (v >= 1000) return `$${(v / 1000).toFixed(0)}K`;
        return `$${v.toFixed(0)}`;
    };

    const refreshAll = () => {
        dispatch(fetchDeals());
        dispatch(fetchDealStats());
        dispatch(fetchDealBoard());
    };

    const columns: Column[] = [
        { accessor: 'title', title: 'Deal', sortable: true },
        { accessor: 'company_name', title: 'Company', sortable: true, render: (row: Deal) => row.company_name || '-' },
        { accessor: 'stage_name', title: 'Stage', sortable: true, render: (row: Deal) => (
            <span className="text-sm font-medium" style={{ color: row.stage_color }}>{row.stage_name}</span>
        )},
        { accessor: 'value', title: 'Value', sortable: true, render: (row: Deal) => `${row.currency} ${Number(row.value).toLocaleString()}` },
        { accessor: 'priority', title: 'Priority', sortable: true, render: (row: Deal) => (
            <span className={`text-sm font-medium capitalize ${PRIORITY_COLORS[row.priority] || ''}`}>{row.priority}</span>
        )},
        { accessor: 'probability', title: 'Prob.', sortable: true, render: (row: Deal) => `${row.probability}%` },
        { accessor: 'owner_name', title: 'Owner', sortable: true, render: (row: Deal) => row.owner_name || '-' },
        { accessor: 'expected_close_date', title: 'Close Date', sortable: true, render: (row: Deal) => row.expected_close_date ? new Date(row.expected_close_date).toLocaleDateString() : '-' },
    ];

    const actions = (row: Deal) => (
        <>
            <button onClick={() => { setSelected(row); setViewOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEye size={16} /> View
            </button>
            <button onClick={() => openEdit(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEdit size={16} /> Edit
            </button>
            <button onClick={() => { setSelected(row); setMoveOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconArrowRight size={16} /> Move Stage
            </button>
            <button onClick={() => { setSelected(row); setConfirmOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                <IconTrash size={16} /> Delete
            </button>
        </>
    );

    const openEdit = (row: Deal) => {
        setSelected(row);
        setForm({
            title: row.title, description: row.description,
            lead: row.lead || '', company: row.company || '',
            stage: row.stage, value: row.value, currency: row.currency,
            priority: row.priority, probability: row.probability,
            expected_close_date: row.expected_close_date || '',
            owner: row.owner || '', source: row.source,
        });
        setEditOpen(true);
    };

    const handleCreate = async () => {
        try {
            await dispatch(createDeal(form)).unwrap();
            toast.success('Deal created');
            setCreateOpen(false);
            setForm({});
            refreshAll();
        } catch { toast.error('Failed to create deal'); }
    };

