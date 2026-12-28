import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAllUsers, createUser, updateUser, deactivateUser, activateUser, resetUserPassword, User } from '@/redux/slices/userSlice';
import { getAllRolesWithDetails } from '@/redux/slices/rbacSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconLock, IconLockOpen, IconUsers,
    IconShield, IconActivity, IconAlertCircle, IconKey, IconRefresh,
} from '@tabler/icons-react';

export default function UserManagement() {
    const dispatch = useDispatch<AppDispatch>();
    const { users, loading } = useSelector((state: RootState) => state.users);
    const { roles } = useSelector((state: RootState) => state.rbac);

    const [formOpen, setFormOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [passwordOpen, setPasswordOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [newPassword, setNewPassword] = useState('');

    const [form, setForm] = useState({
        email: '', username: '', first_name: '', last_name: '', phone: '',
        password: '', role_ids: [] as string[], is_active: true,
    });

    useEffect(() => {
        dispatch(fetchAllUsers());
        dispatch(getAllRolesWithDetails());
    }, [dispatch]);

    const analytics = useMemo(() => {
        const active = users.filter((u) => u.is_active);
        const inactive = users.filter((u) => !u.is_active);
        const withRoles = users.filter((u) => u.roles && u.roles.length > 0);
        return {
            total: users.length,
            active: active.length,
            inactive: inactive.length,
            withRoles: withRoles.length,
            activePercent: users.length > 0 ? Math.round((active.length / users.length) * 100) : 0,
        };
    }, [users]);

    const roleOptions = roles.map((r) => ({ value: r.id, label: r.name }));

    const resetForm = () => {
        setForm({ email: '', username: '', first_name: '', last_name: '', phone: '', password: '', role_ids: [], is_active: true });
        setEditMode(false);
        setSelectedUser(null);
    };

    const openCreate = () => { resetForm(); setFormOpen(true); };

    const openEdit = (user: User) => {
        setSelectedUser(user);
        setEditMode(true);
        setForm({
            email: user.email, username: user.username || '', first_name: user.first_name,
            last_name: user.last_name, phone: user.phone || '', password: '',
            role_ids: user.roles?.map((r) => r.id) || [], is_active: user.is_active,
        });
        setFormOpen(true);
    };

    const openView = (user: User) => { setSelectedUser(user); setViewOpen(true); };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editMode && selectedUser) {
                await dispatch(updateUser({
                    id: selectedUser.id,
                    data: { first_name: form.first_name, last_name: form.last_name, phone: form.phone, role_ids: form.role_ids, is_active: form.is_active },
                })).unwrap();
                toast.success('User updated');
            } else {
                await dispatch(createUser({
                    email: form.email, username: form.username || form.email.split('@')[0],
                    first_name: form.first_name, last_name: form.last_name, phone: form.phone,
                    password: form.password, role_ids: form.role_ids, is_active: form.is_active,
                })).unwrap();
                toast.success('User created');
            }
            setFormOpen(false);
            resetForm();
            dispatch(fetchAllUsers());
        } catch (err: any) {
            const msg = typeof err === 'string' ? err : err?.email?.[0] || err?.detail || 'Operation failed';
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    };

    const handleToggleStatus = async () => {
        if (!selectedUser) return;
        setSubmitting(true);
        try {
            if (selectedUser.is_active) {
                await dispatch(deactivateUser(selectedUser.id)).unwrap();
                toast.success('User deactivated');
            } else {
                await dispatch(activateUser(selectedUser.id)).unwrap();
                toast.success('User activated');
            }
            dispatch(fetchAllUsers());
        } catch { toast.error('Failed to update status'); }
        finally { setSubmitting(false); setConfirmOpen(false); setSelectedUser(null); }
    };

    const handleResetPassword = async () => {
        if (!selectedUser || !newPassword) return;
        setSubmitting(true);
        try {
            await dispatch(resetUserPassword({ id: selectedUser.id, new_password: newPassword })).unwrap();
            toast.success('Password reset');
            setPasswordOpen(false);
            setNewPassword('');
        } catch { toast.error('Failed to reset password'); }
        finally { setSubmitting(false); }
    };

    const columns: Column<User>[] = [
        { accessor: 'email', title: 'Email', render: (row) => <span className="font-medium text-gray-800">{row.email}</span> },
        { accessor: 'first_name', title: 'First Name' },
        { accessor: 'last_name', title: 'Last Name' },
        {
            accessor: 'roles', title: 'Roles', sortable: false,
            render: (row) => (
                <div className="flex flex-wrap gap-1">
                    {row.roles?.length > 0 ? row.roles.map((r) => (
                        <span key={r.id} className="text-[11px] font-medium text-orange-600">{r.name}</span>
                    )) : <span className="text-xs text-gray-400">No role</span>}
                </div>
            ),
        },
        {
            accessor: 'is_active', title: 'Status',
            render: (row) => (
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${row.is_active ? 'text-green-600' : 'text-red-600'}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${row.is_active ? 'bg-green-500' : 'bg-red-500'}`} />
                    {row.is_active ? 'Active' : 'Inactive'}
                </span>
            ),
        },
        {
            accessor: 'date_joined', title: 'Joined',
            render: (row) => <span className="text-xs text-gray-500">{new Date(row.date_joined).toLocaleDateString()}</span>,
        },
    ];

    const actions = (row: User) => (
        <>
            <button onClick={() => openView(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEye size={16} /> View
            </button>
            <button onClick={() => openEdit(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEdit size={16} /> Edit
            </button>
            <button onClick={() => { setSelectedUser(row); setPasswordOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconKey size={16} /> Reset Password
            </button>
            <button onClick={() => { setSelectedUser(row); setConfirmOpen(true); }} className={`flex w-full items-center gap-2 px-4 py-2 text-sm ${row.is_active ? 'text-red-600 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}`}>
                {row.is_active ? <><IconLock size={16} /> Deactivate</> : <><IconLockOpen size={16} /> Activate</>}
            </button>
        </>
    );

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />

            <div>
                <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
                <p className="text-sm text-gray-500 mt-1">Monitor and manage all user accounts in the system.</p>
            </div>

            {/* Analytics Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">Total Users</span>
                        <IconUsers size={20} className="text-gray-400" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{analytics.total}</p>
                </div>
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">Active Users</span>
                        <IconActivity size={20} className="text-green-400" />
                    </div>
                    <p className="text-2xl font-bold text-green-600">{analytics.active}</p>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-gray-100">
                        <div className="h-1.5 rounded-full bg-green-500 transition-all" style={{ width: `${analytics.activePercent}%` }} />
                    </div>
                </div>
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">Inactive Users</span>
                        <IconAlertCircle size={20} className="text-yellow-400" />
                    </div>
                    <p className="text-2xl font-bold text-yellow-600">{analytics.inactive}</p>
                </div>
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">With Roles</span>
                        <IconShield size={20} className="text-blue-400" />
                    </div>
                    <p className="text-2xl font-bold text-blue-600">{analytics.withRoles}</p>
                </div>
            </div>

            {/* Users Table */}
            <div className="flex items-center gap-2 mb-2">
                <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={openCreate}>
                    Add User
                </DefaultButton>
            </div>

            <DataGrid
                columns={columns}
                data={users}
                title="All Users"
                loading={loading}
                onRefresh={() => dispatch(fetchAllUsers())}
                actions={actions}
                idAccessor="id"
            />

            {/* Create/Edit Modal */}
            <Modal isOpen={formOpen} onClose={() => { setFormOpen(false); resetForm(); }} title={editMode ? 'Edit User' : 'Create User'} maxWidth="36rem">
                <form onSubmit={handleSubmit} className="space-y-4">
                    {!editMode && (
                        <TextInput label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="user@smoothsurf.com" required />
                    )}
                    <div className="grid grid-cols-2 gap-4">
                        <TextInput label="First Name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} placeholder="First name" required />
                        <TextInput label="Last Name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} placeholder="Last name" required />
                    </div>
                    <TextInput label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+256..." />
                    {!editMode && (
                        <TextInput label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min 6 characters" required />
                    )}
                    <SelectInput
                        label="Roles"
                        isMulti
                        options={roleOptions}
                        value={roleOptions.filter((o) => form.role_ids.includes(o.value))}
                        onChange={(val) => {
                            const selected = Array.isArray(val) ? val.map((v: any) => v.value) : [];
                            setForm({ ...form, role_ids: selected });
                        }}
                        placeholder="Select roles..."
                    />
                    <div className="flex items-center gap-4 pt-2 border-t border-gray-100">
                        <DefaultButton type="submit" variant="primary" disabled={submitting}>
                            {submitting ? 'Saving...' : editMode ? 'Update User' : 'Create User'}
                        </DefaultButton>
                        <CancelButton onClick={() => { setFormOpen(false); resetForm(); }}>Cancel</CancelButton>
                    </div>
                </form>
            </Modal>

            {/* View Modal */}
            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="User Details" maxWidth="36rem">
                {selectedUser && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="text-xs font-medium text-gray-500">Email</label><p className="text-sm text-gray-900 mt-0.5">{selectedUser.email}</p></div>
                            <div><label className="text-xs font-medium text-gray-500">Full Name</label><p className="text-sm text-gray-900 mt-0.5">{selectedUser.first_name} {selectedUser.last_name}</p></div>
                            <div><label className="text-xs font-medium text-gray-500">Phone</label><p className="text-sm text-gray-900 mt-0.5">{selectedUser.phone || 'N/A'}</p></div>
                            <div><label className="text-xs font-medium text-gray-500">Status</label><p className="mt-0.5"><span className={`text-sm font-medium ${selectedUser.is_active ? 'text-green-600' : 'text-red-600'}`}>{selectedUser.is_active ? 'Active' : 'Inactive'}</span></p></div>
                            <div><label className="text-xs font-medium text-gray-500">Joined</label><p className="text-sm text-gray-900 mt-0.5">{new Date(selectedUser.date_joined).toLocaleDateString()}</p></div>
                            <div><label className="text-xs font-medium text-gray-500">Last Login</label><p className="text-sm text-gray-900 mt-0.5">{selectedUser.last_login ? new Date(selectedUser.last_login).toLocaleString() : 'Never'}</p></div>
                        </div>
                        <div>
                            <label className="text-xs font-medium text-gray-500">Roles</label>
                            <div className="flex flex-wrap gap-1 mt-1">
                                {selectedUser.roles?.length > 0 ? selectedUser.roles.map((r) => (
                                    <span key={r.id} className="text-xs font-medium text-orange-600">{r.name}</span>
                                )) : <span className="text-sm text-gray-400">No roles assigned</span>}
                            </div>
                        </div>
                        <div className="flex gap-2 pt-3 border-t border-gray-100">
                            <DefaultButton variant="primary" size="sm" icon={<IconEdit size={16} />} onClick={() => { setViewOpen(false); openEdit(selectedUser); }}>Edit</DefaultButton>
                            <CancelButton onClick={() => setViewOpen(false)}>Close</CancelButton>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Reset Password Modal */}
            <Modal isOpen={passwordOpen} onClose={() => { setPasswordOpen(false); setNewPassword(''); }} title="Reset Password" maxWidth="24rem">
                <div className="space-y-4">
                    <p className="text-sm text-gray-600">Reset password for <strong>{selectedUser?.email}</strong></p>
                    <TextInput label="New Password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min 6 characters" required />
                    <div className="flex gap-2">
                        <DefaultButton variant="primary" size="sm" disabled={submitting || newPassword.length < 6} onClick={handleResetPassword}>
                            {submitting ? 'Resetting...' : 'Reset Password'}
                        </DefaultButton>
                        <CancelButton onClick={() => { setPasswordOpen(false); setNewPassword(''); }}>Cancel</CancelButton>
                    </div>
                </div>
            </Modal>

            {/* Confirm Deactivate/Activate */}
            <ConfirmDialog
                open={confirmOpen}
                title={selectedUser?.is_active ? 'Deactivate User' : 'Activate User'}
                message={<>Are you sure you want to {selectedUser?.is_active ? 'deactivate' : 'activate'} <strong>{selectedUser?.email}</strong>?</>}
                confirmLabel={selectedUser?.is_active ? 'Deactivate' : 'Activate'}
                destructive={selectedUser?.is_active}
                onConfirm={handleToggleStatus}
                onCancel={() => { setConfirmOpen(false); setSelectedUser(null); }}
                loading={submitting}
            />
        </div>
    );
}
