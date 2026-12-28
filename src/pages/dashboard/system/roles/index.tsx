import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import { getAllRolesWithDetails, createRole, deleteRole } from '@/redux/slices/rbacSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEye, IconTrash, IconUsersGroup, IconShieldLock,
    IconCircleCheckFilled, IconCircleXFilled,
} from '@tabler/icons-react';

export default function RolesManagement() {
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    const { roles, loading } = useSelector((state: RootState) => state.rbac);

    const [formOpen, setFormOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState<any>(null);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({ name: '', text_id: '', description: '' });

    useEffect(() => { dispatch(getAllRolesWithDetails()); }, [dispatch]);

    const analytics = useMemo(() => {
        const list = Array.isArray(roles) ? roles : [];
        const active = list.filter((r) => r.is_active);
        const totalMembers = list.reduce((sum, r) => sum + (r.members?.length || 0), 0);
        return {
            total: list.length,
            active: active.length,
            totalMembers,
            avg: list.length > 0 ? Math.round(totalMembers / list.length) : 0,
        };
    }, [roles]);

    const resetForm = () => { setForm({ name: '', text_id: '', description: '' }); };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await dispatch(createRole(form)).unwrap();
            toast.success('Role created');
            setFormOpen(false);
            resetForm();
            dispatch(getAllRolesWithDetails());
        } catch (err: any) {
            toast.error(typeof err === 'string' ? err : 'Failed to create role');
        } finally { setSubmitting(false); }
    };

    const handleDelete = async () => {
        if (!selectedRole) return;
        setSubmitting(true);
        try {
            await dispatch(deleteRole(selectedRole.id)).unwrap();
            toast.success('Role deleted');
            dispatch(getAllRolesWithDetails());
        } catch { toast.error('Failed to delete role'); }
        finally { setSubmitting(false); setConfirmOpen(false); setSelectedRole(null); }
    };

    const columns: Column[] = [
        { accessor: 'name', title: 'Role Name', render: (row) => <span className="font-semibold text-gray-800">{row.name}</span> },
        { accessor: 'text_id', title: 'Text ID', render: (row) => <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">{row.text_id}</code> },
        { accessor: 'description', title: 'Description', render: (row) => <span className="text-sm text-gray-500">{row.description || '—'}</span> },
        {
            accessor: 'member_count', title: 'Members',
            render: (row) => <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">{row.members?.length ?? row.member_count ?? 0}</span>,
        },
        {
            accessor: 'is_active', title: 'Status',
            render: (row) => row.is_active
                ? <span className="inline-flex items-center gap-1 text-xs text-green-600"><IconCircleCheckFilled size={14} /> Active</span>
                : <span className="inline-flex items-center gap-1 text-xs text-red-600"><IconCircleXFilled size={14} /> Inactive</span>,
        },
    ];

    const actions = (row: any) => (
        <>
            <button onClick={() => router.push(`/dashboard/system/roles/${row.id}`)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEye size={16} /> View & Edit Permissions
            </button>
            <button onClick={() => { setSelectedRole(row); setConfirmOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                <IconTrash size={16} /> Delete
            </button>
        </>
    );

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Roles Management</h1>
                <p className="text-sm text-gray-500 mt-1">Configure system roles and their permissions.</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">Total Roles</span>
                        <IconShieldLock size={20} className="text-gray-400" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{analytics.total}</p>
                </div>
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">Active Roles</span>
                        <IconCircleCheckFilled size={20} className="text-green-400" />
                    </div>
                    <p className="text-2xl font-bold text-green-600">{analytics.active}</p>
                </div>
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">Total Assignments</span>
                        <IconUsersGroup size={20} className="text-blue-400" />
                    </div>
                    <p className="text-2xl font-bold text-blue-600">{analytics.totalMembers}</p>
                </div>
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">Avg Members/Role</span>
                        <IconUsersGroup size={20} className="text-orange-400" />
                    </div>
                    <p className="text-2xl font-bold text-orange-600">{analytics.avg}</p>
                </div>
            </div>

            <div className="flex items-center gap-2 mb-2">
                <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={() => setFormOpen(true)}>Add Role</DefaultButton>
            </div>

            <DataGrid columns={columns} data={roles} title="System Roles" loading={loading} onRefresh={() => dispatch(getAllRolesWithDetails())} actions={actions} idAccessor="id" />

            <Modal isOpen={formOpen} onClose={() => { setFormOpen(false); resetForm(); }} title="Create Role" maxWidth="30rem">
                <form onSubmit={handleCreate} className="space-y-4">
                    <TextInput label="Role Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, text_id: e.target.value.toLowerCase().replace(/\s+/g, '_') })} placeholder="e.g. Sales Manager" required />
                    <TextInput label="Text ID" value={form.text_id} onChange={(e) => setForm({ ...form, text_id: e.target.value })} placeholder="e.g. sales_manager" required />
                    <TextAreaInput label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Role description..." />
                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                        <DefaultButton type="submit" variant="primary" disabled={submitting}>{submitting ? 'Creating...' : 'Create Role'}</DefaultButton>
                        <CancelButton onClick={() => { setFormOpen(false); resetForm(); }}>Cancel</CancelButton>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                open={confirmOpen}
                title="Delete Role"
                message={<>Are you sure you want to delete <strong>{selectedRole?.name}</strong>? This cannot be undone.</>}
                confirmLabel="Delete"
                destructive
                onConfirm={handleDelete}
                onCancel={() => { setConfirmOpen(false); setSelectedRole(null); }}
                loading={submitting}
            />
        </div>
    );
}
