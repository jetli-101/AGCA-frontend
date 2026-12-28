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

