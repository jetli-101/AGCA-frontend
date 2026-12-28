import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import { getGroupById, updateGroup, addGroupMember, removeGroupMember } from '@/redux/slices/groupSlice';
import { fetchAllUsers } from '@/redux/slices/userSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import Tab from '@/components/Tab';
import BreadCrumb from '@/components/BreadCrumb';
import { TextInput, TextAreaInput, SelectInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import {
    IconArrowLeft, IconLoader2, IconPlus, IconTrash,
} from '@tabler/icons-react';

export default function UserGroupDetail() {
    const router = useRouter();
    const dispatch = useDispatch<AppDispatch>();
    const { id } = router.query;

    const { currentGroup: group, loading } = useSelector((state: RootState) => state.groups);
    const { users } = useSelector((state: RootState) => state.users);

    const [activeTab, setActiveTab] = useState('details');
    const [isReady, setIsReady] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [memberModalOpen, setMemberModalOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [selectedMember, setSelectedMember] = useState<any>(null);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [editedGroup, setEditedGroup] = useState({
        name: '', description: '', text_id: '',
    });

    useEffect(() => {
        if (!id) return;
        const load = async () => {
            await dispatch(getGroupById(id as string));
            await dispatch(fetchAllUsers());
            setIsReady(true);
        };
        load();
    }, [dispatch, id]);

    useEffect(() => {
        if (group) {
            setEditedGroup({
                name: group.name || '',
                description: group.description || '',
                text_id: group.text_id || '',
            });
        }
    }, [group]);

    const tabs = [
        { id: 'details', label: 'Details' },
        { id: 'members', label: 'Members' },
    ];

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await dispatch(updateGroup({
                id: id as string,
                data: { name: editedGroup.name, description: editedGroup.description },
            })).unwrap();
            toast.success('Group updated');
            dispatch(getGroupById(id as string));
        } catch {
            toast.error('Failed to save group');
        } finally {
            setIsSaving(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setEditedGroup((prev) => ({ ...prev, [name]: value }));
    };

    const memberColumns: Column[] = [
        {
            accessor: 'first_name', title: 'First Name',
            render: (row) => <span className="font-medium text-gray-800">{row.first_name}</span>,
        },
        {
            accessor: 'last_name', title: 'Last Name',
            render: (row) => <span className="font-medium text-gray-800">{row.last_name}</span>,
        },
        {
            accessor: 'email', title: 'Email',
            render: (row) => <span className="text-blue-600">{row.email}</span>,
        },
    ];

    const memberActions = (row: any) => (
        <button
            onClick={() => { setSelectedMember(row); setConfirmOpen(true); }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
        >
            <IconTrash size={16} /> Remove
        </button>
    );

    const handleAddMember = async () => {
        if (!selectedUser) {
            toast.error('Please select a user');
            return;
        }
        setIsSubmitting(true);
        try {
            await dispatch(addGroupMember({ groupId: id as string, userId: selectedUser.value })).unwrap();
            toast.success('Member added');
            setMemberModalOpen(false);
            setSelectedUser(null);
            dispatch(getGroupById(id as string));
        } catch {
            toast.error('Failed to add member');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRemoveMember = async () => {
        if (!selectedMember) return;
        setIsSubmitting(true);
        try {
            await dispatch(removeGroupMember({ groupId: id as string, userId: selectedMember.id })).unwrap();
            toast.success('Member removed');
            dispatch(getGroupById(id as string));
        } catch {
            toast.error('Failed to remove member');
        } finally {
            setIsSubmitting(false);
            setConfirmOpen(false);
            setSelectedMember(null);
        }
    };

    const userOptions = (Array.isArray(users) ? users : []).map((u: any) => ({
        value: u.id,
        label: `${u.first_name} ${u.last_name}`,
    }));

