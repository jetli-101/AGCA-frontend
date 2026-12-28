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

    if (!isReady || (loading && !group)) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <IconLoader2 className="h-10 w-10 animate-spin text-orange-500" />
                    <p className="text-sm text-gray-500">Loading group details...</p>
                </div>
            </div>
        );
    }

    if (!group) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <p className="text-gray-500">Group not found</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-4 sm:p-6">
            <BreadCrumb />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Group: <span className="text-orange-600">{group.name}</span>
                    </h1>
                    <p className="text-sm text-gray-500">Manage group details and members</p>
                </div>
                <DefaultButton
                    variant="outline"
                    size="sm"
                    icon={<IconArrowLeft size={16} />}
                    onClick={() => router.push('/dashboard/system/user-groups')}
                >
                    Back to Groups
                </DefaultButton>
            </div>

            <div className="space-y-4">
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-6">
                        {tabs.map((tab) => (
                            <Tab key={tab.id} label={tab.label} isActive={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} />
                        ))}
                    </nav>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
                    {activeTab === 'details' && (
                        <div className="space-y-5 p-6">
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <TextInput label="Group ID" name="text_id" value={editedGroup.text_id} disabled />
                                <TextInput label="Group Name" name="name" value={editedGroup.name} onChange={handleInputChange} />
                            </div>
                            <TextAreaInput label="Description" name="description" value={editedGroup.description} onChange={handleInputChange} rows={4} />
                            <div className="flex justify-end border-t border-gray-100 pt-2">
                                <DefaultButton variant="primary" onClick={handleSave} disabled={isSaving}>
                                    {isSaving && <IconLoader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Save Changes
                                </DefaultButton>
                            </div>
                        </div>
                    )}

                    {activeTab === 'members' && (
                        <div className="space-y-4 p-6">
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900">Group Members</h3>
                                    <p className="text-sm text-gray-500">{group.members?.length || group.member_count || 0} member(s)</p>
                                </div>
                                <DefaultButton
                                    variant="primary"
                                    size="sm"
                                    icon={<IconPlus size={16} />}
                                    onClick={() => setMemberModalOpen(true)}
                                >
                                    Add Member
                                </DefaultButton>
                            </div>

                            <DataGrid
                                columns={memberColumns}
                                data={group.members || []}
                                title={`${group.name} - Members`}
                                loading={loading}
                                actions={memberActions}
                                idAccessor="id"
                            />
                        </div>
                    )}
                </div>
            </div>

            <Modal
                isOpen={memberModalOpen}
                onClose={() => { setMemberModalOpen(false); setSelectedUser(null); }}
                title="Add Member to Group"
                maxWidth="28rem"
            >
                <div className="space-y-4">
                    <p className="text-sm text-gray-500">Select a user to add to the <strong>{group.name}</strong> group.</p>
                    <SelectInput
                        label="User"
                        options={userOptions}
                        value={selectedUser}
                        onChange={(val: any) => setSelectedUser(val)}
                        placeholder="Search users..."
                    />
                    <div className="flex gap-2 border-t border-gray-100 pt-2">
                        <DefaultButton variant="primary" onClick={handleAddMember} disabled={!selectedUser || isSubmitting}>
                            {isSubmitting ? 'Adding...' : 'Add Member'}
                        </DefaultButton>
                        <CancelButton onClick={() => { setMemberModalOpen(false); setSelectedUser(null); }}>
                            Cancel
                        </CancelButton>
                    </div>
                </div>
            </Modal>

            <ConfirmDialog
                open={confirmOpen}
                title="Remove Member"
                message={<>Remove <strong>{selectedMember?.first_name} {selectedMember?.last_name}</strong> from this group?</>}
                confirmLabel="Remove"
                destructive
                onConfirm={handleRemoveMember}
                onCancel={() => { setConfirmOpen(false); setSelectedMember(null); }}
                loading={isSubmitting}
            />
        </div>
    );
}
