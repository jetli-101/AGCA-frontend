import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAllGroups, createGroup, deleteGroup } from '@/redux/slices/groupSlice';
import { fetchAllUsers } from '@/redux/slices/userSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEye, IconTrash, IconUsersGroup,
    IconCircleCheckFilled, IconCircleXFilled, IconUsers,
} from '@tabler/icons-react';

export default function UserGroupsManagement() {
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    const { groups, loading } = useSelector((state: RootState) => state.groups);

    const [formOpen, setFormOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [selectedGroup, setSelectedGroup] = useState<any>(null);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({ name: '', text_id: '', description: '' });

    useEffect(() => {
        dispatch(fetchAllGroups());
    }, [dispatch]);

    const groupList = Array.isArray(groups) ? groups : [];

    const analytics = useMemo(() => {
        const active = groupList.filter((g) => g.is_active);
        const totalMembers = groupList.reduce((sum, g) => sum + (g.member_count || 0), 0);
        return {
            total: groupList.length,
            active: active.length,
            totalMembers,
            avg: groupList.length > 0 ? Math.round(totalMembers / groupList.length) : 0,
        };
    }, [groupList]);

    const resetForm = () => { setForm({ name: '', text_id: '', description: '' }); };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await dispatch(createGroup(form)).unwrap();
            toast.success('Group created');
            setFormOpen(false);
            resetForm();
            dispatch(fetchAllGroups());
        } catch (err: any) {
            toast.error(typeof err === 'string' ? err : 'Failed to create group');
        } finally { setSubmitting(false); }
    };

    const handleDelete = async () => {
        if (!selectedGroup) return;
        setSubmitting(true);
        try {
            await dispatch(deleteGroup(selectedGroup.id)).unwrap();
            toast.success('Group deleted');
            dispatch(fetchAllGroups());
        } catch { toast.error('Failed to delete group'); }
        finally { setSubmitting(false); setConfirmOpen(false); setSelectedGroup(null); }
    };

    const columns: Column[] = [
        {
            accessor: 'name', title: 'Group Name',
            render: (row) => <span className="font-semibold text-gray-800">{row.name}</span>,
        },
        {
            accessor: 'text_id', title: 'Text ID',
            render: (row) => <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">{row.text_id}</code>,
        },
        {
            accessor: 'description', title: 'Description',
            render: (row) => <span className="text-sm text-gray-500">{row.description || '—'}</span>,
        },
        {
            accessor: 'member_count', title: 'Members',
            render: (row) => (
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                    {row.member_count ?? 0}
                </span>
            ),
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
            <button
                onClick={() => router.push(`/dashboard/system/user-groups/${row.id}`)}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
                <IconEye size={16} /> View & Manage Members
            </button>
            <button
                onClick={() => { setSelectedGroup(row); setConfirmOpen(true); }}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
            >
                <IconTrash size={16} /> Delete
            </button>
        </>
    );

