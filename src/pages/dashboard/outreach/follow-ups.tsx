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

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total" value={stats?.total ?? 0} icon={IconCalendarEvent} color="text-blue-600" />
                <StatCard label="Pending" value={stats?.pending ?? 0} icon={IconClock} color="text-orange-600" />
                <StatCard label="Completed" value={stats?.completed ?? 0} icon={IconCheck} color="text-emerald-600" />
                <StatCard label="Overdue" value={stats?.overdue ?? 0} icon={IconAlertTriangle} color="text-red-600" />
            </div>

            <DataGrid
                title="Follow-ups"
                columns={columns}
                data={followUps}
                searchable
                sortable
                paginate
                rowsPerPage={15}
                exportable
                printable
                actions={actions}
                loading={loading}
                onRefresh={load}
                onRowClick={(row: FollowUp) => { setSelected(row); setViewOpen(true); }}
                emptyMessage="No follow-ups found"
            />

            {/* Create */}
            <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Follow-up" maxWidth="550px">
                <div className="space-y-4">
                    <TextInput label="Subject" value={form.subject || ''} onChange={(e: any) => setForm({ ...form, subject: e.target.value })} required />
                    <div className="grid grid-cols-2 gap-3">
                        <SelectInput
                            label="Type"
                            options={TYPE_OPTIONS}
                            value={TYPE_OPTIONS.find((o) => o.value === form.follow_up_type) || null}
                            onChange={(val: any) => setForm({ ...form, follow_up_type: val?.value || 'email' })}
                        />
                        <TextInput label="Due Date" type="datetime-local" value={form.due_date || ''} onChange={(e: any) => setForm({ ...form, due_date: e.target.value })} required />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <SelectInput
                            label="Lead"
                            options={leadOptions}
                            value={leadOptions.find((o) => o.value === form.lead) || null}
                            onChange={(val: any) => setForm({ ...form, lead: val?.value || '' })}
                            isClearable
                            isSearchable
                        />
                        <SelectInput
                            label="Assigned To"
                            options={userOptions}
                            value={userOptions.find((o) => o.value === form.assigned_to) || null}
                            onChange={(val: any) => setForm({ ...form, assigned_to: val?.value || '' })}
                            isClearable
                        />
                    </div>
                    <TextAreaInput label="Notes" value={form.notes || ''} onChange={(e: any) => setForm({ ...form, notes: e.target.value })} rows={3} />
                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                        <DefaultButton variant="primary" onClick={handleCreate}>Create Follow-up</DefaultButton>
                        <CancelButton onClick={() => setCreateOpen(false)}>Cancel</CancelButton>
                    </div>
                </div>
            </Modal>

            {/* View */}
            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Follow-up Details" maxWidth="550px" showClose>
                {selected && (
                    <div className="space-y-4">
                        <h3 className="text-lg font-bold text-gray-900">{selected.subject}</h3>
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            <DetailField label="Type" value={selected.follow_up_type} />
                            <DetailField label="Status" value={selected.status} />
                            <DetailField label="Due Date" value={new Date(selected.due_date).toLocaleString()} />
                            <DetailField label="Lead" value={selected.lead_name || '-'} />
                            <DetailField label="Company" value={selected.company_name || '-'} />
                            <DetailField label="Assigned To" value={selected.assigned_to_name || '-'} />
                            {selected.completed_at && <DetailField label="Completed" value={new Date(selected.completed_at).toLocaleString()} />}
                        </div>
                        {selected.notes && (
                            <div>
                                <p className="mb-1 text-xs font-medium text-gray-400">Notes</p>
                                <p className="text-sm text-gray-700 whitespace-pre-wrap">{selected.notes}</p>
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            <ConfirmDialog
                open={confirmOpen}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={handleDelete}
                title="Delete Follow-up"
                message={`Are you sure you want to delete "${selected?.subject}"?`}
                destructive
            />
        </div>
    );
}

function StatCard({ label, value, icon: Icon, color = 'text-gray-400' }: { label: string; value: string | number; icon: any; color?: string }) {
    return (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
                <Icon size={18} className={color} />
            </div>
            <p className="text-xl font-bold text-gray-900">{value}</p>
            <p className="mt-0.5 text-xs text-gray-500">{label}</p>
        </div>
    );
}

function DetailField({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="text-xs font-medium text-gray-400">{label}</p>
            <p className="mt-0.5 text-sm font-medium text-gray-800 capitalize">{value}</p>
        </div>
    );
}
