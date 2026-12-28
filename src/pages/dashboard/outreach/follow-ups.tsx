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

export default function FollowUpsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { followUps, followUpStats } = useSelector((s: RootState) => s.outreach);
    const { leads } = useSelector((s: RootState) => s.leads);
    const { companies } = useSelector((s: RootState) => s.companies);
    const { users } = useSelector((s: RootState) => s.users);

    const [createOpen, setCreateOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [selected, setSelected] = useState<FollowUp | null>(null);
    const [form, setForm] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        load();
        dispatch(fetchLeads());
        dispatch(fetchCompanies());
        dispatch(fetchAllUsers());
    }, [dispatch]);

    const load = () => {
        setLoading(true);
        Promise.all([dispatch(fetchFollowUps()), dispatch(fetchFollowUpStats())]).finally(() => setLoading(false));
    };

    const leadOptions = useMemo(() => (Array.isArray(leads) ? leads : []).map((l: any) => ({ value: l.id, label: l.full_name || `${l.first_name} ${l.last_name}` })), [leads]);
    const companyOptions = useMemo(() => (Array.isArray(companies) ? companies : []).map((c: any) => ({ value: c.id, label: c.name })), [companies]);
    const userOptions = useMemo(() => (Array.isArray(users) ? users : []).map((u: any) => ({ value: u.id, label: u.full_name || `${u.first_name} ${u.last_name}` })), [users]);

    const stats = followUpStats;

    const columns: Column[] = [
        { accessor: 'subject', title: 'Subject', sortable: true },
        { accessor: 'lead_name', title: 'Lead', sortable: true, render: (row: FollowUp) => row.lead_name || '-' },
        { accessor: 'follow_up_type', title: 'Type', sortable: true, render: (row: FollowUp) => (
            <span className="text-sm capitalize">{row.follow_up_type}</span>
        )},
        { accessor: 'status', title: 'Status', sortable: true, render: (row: FollowUp) => {
            const isOverdue = row.status === 'pending' && new Date(row.due_date) < new Date();
            return <span className={`text-sm font-medium capitalize ${isOverdue ? 'text-red-600' : STATUS_COLORS[row.status] || ''}`}>{isOverdue ? 'Overdue' : row.status}</span>;
        }},
        { accessor: 'due_date', title: 'Due Date', sortable: true, render: (row: FollowUp) => new Date(row.due_date).toLocaleDateString() },
        { accessor: 'assigned_to_name', title: 'Assigned To', sortable: true, render: (row: FollowUp) => row.assigned_to_name || '-' },
    ];

    const actions = (row: FollowUp) => (
        <>
            <button onClick={() => { setSelected(row); setViewOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEye size={16} /> View
            </button>
            {row.status === 'pending' && (
                <button onClick={() => handleComplete(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-green-600 hover:bg-gray-50">
                    <IconCheck size={16} /> Complete
                </button>
            )}
            <button onClick={() => { setSelected(row); setConfirmOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                <IconTrash size={16} /> Delete
            </button>
        </>
    );

    const handleCreate = async () => {
        try {
            await dispatch(createFollowUp(form)).unwrap();
            toast.success('Follow-up created');
            setCreateOpen(false);
            setForm({});
            load();
        } catch { toast.error('Failed to create follow-up'); }
    };

    const handleComplete = async (fu: FollowUp) => {
        try {
            await dispatch(completeFollowUp(fu.id)).unwrap();
            toast.success('Follow-up completed');
            load();
        } catch { toast.error('Failed to complete follow-up'); }
    };

    const handleDelete = async () => {
        if (!selected) return;
        try {
            await dispatch(deleteFollowUp(selected.id)).unwrap();
            toast.success('Follow-up deleted');
            setConfirmOpen(false);
            load();
        } catch { toast.error('Failed to delete follow-up'); }
    };

    return (
        <div className="space-y-4">
            <Breadcrumb />

            <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-gray-900">Follow-ups</h1>
                <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={() => { setForm({ follow_up_type: 'email', status: 'pending', due_date: '' }); setCreateOpen(true); }}>
                    New Follow-up
                </DefaultButton>
            </div>

