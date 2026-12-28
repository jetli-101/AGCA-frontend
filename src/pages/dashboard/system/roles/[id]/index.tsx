import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    getRoleById,
    getAllSystemAuthorizations,
    updateRole,
    addRoleMember,
    removeRoleMember,
} from '@/redux/slices/rbacSlice';
import { fetchAllUsers } from '@/redux/slices/userSlice';
import { RolesAccordion } from '@/components/RolesAccordion';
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

export default function RoleDetail() {
    const router = useRouter();
    const dispatch = useDispatch<AppDispatch>();
    const { id } = router.query;

    const { currentRole: role, roleAuthorizations, loading } = useSelector((state: RootState) => state.rbac);
    const { users } = useSelector((state: RootState) => state.users);

    const [activeTab, setActiveTab] = useState('details');
    const [isReady, setIsReady] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [memberModalOpen, setMemberModalOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [selectedMember, setSelectedMember] = useState<any>(null);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [editedRole, setEditedRole] = useState({
        name: '',
        description: '',
        text_id: '',
    });

    useEffect(() => {
        if (!id) return;
        const load = async () => {
            await dispatch(getRoleById(id as string));
            await dispatch(getAllSystemAuthorizations(id as string));
            await dispatch(fetchAllUsers());
            setIsReady(true);
        };
        load();
    }, [dispatch, id]);

    useEffect(() => {
        if (role) {
            setEditedRole({
                name: role.name || '',
                description: role.description || '',
                text_id: role.text_id || '',
            });
        }
    }, [role]);

    const tabs = [
        { id: 'details', label: 'Details' },
        { id: 'permissions', label: 'Permissions' },
        { id: 'members', label: 'Members' },
    ];

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await dispatch(updateRole({
                id: id as string,
                data: { name: editedRole.name, description: editedRole.description },
            })).unwrap();
            toast.success('Role updated');
            dispatch(getRoleById(id as string));
        } catch {
            toast.error('Failed to save role');
        } finally {
            setIsSaving(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setEditedRole((prev) => ({ ...prev, [name]: value }));
    };

    const memberColumns: Column[] = [
        {
            accessor: 'first_name',
            title: 'First Name',
            render: (row) => <span className="font-medium text-gray-800">{row.first_name}</span>,
        },
        {
            accessor: 'last_name',
            title: 'Last Name',
            render: (row) => <span className="font-medium text-gray-800">{row.last_name}</span>,
        },
        {
            accessor: 'email',
            title: 'Email',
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
            await dispatch(addRoleMember({ roleId: id as string, userId: selectedUser.value })).unwrap();
            toast.success('Member assigned');
            setMemberModalOpen(false);
            setSelectedUser(null);
            dispatch(getRoleById(id as string));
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
            await dispatch(removeRoleMember({ roleId: id as string, userId: selectedMember.id })).unwrap();
            toast.success('Member removed');
            dispatch(getRoleById(id as string));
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

    if (!isReady || (loading && !role)) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <IconLoader2 className="h-10 w-10 animate-spin text-orange-500" />
                    <p className="text-sm text-gray-500">Loading role details...</p>
                </div>
            </div>
        );
    }

    if (!role) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <p className="text-gray-500">Role not found</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-4 sm:p-6">
            <BreadCrumb />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Role: <span className="text-orange-600">{role.name}</span>
                    </h1>
                    <p className="text-sm text-gray-500">Manage role details, permissions, and members</p>
                </div>
                <DefaultButton
                    variant="outline"
                    size="sm"
                    icon={<IconArrowLeft size={16} />}
                    onClick={() => router.push('/dashboard/system/roles')}
                >
                    Back to Roles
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
                                <TextInput
                                    label="Role ID"
                                    name="text_id"
                                    value={editedRole.text_id}
                                    disabled
                                />
                                <TextInput
                                    label="Role Name"
                                    name="name"
                                    value={editedRole.name}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <TextAreaInput
                                label="Description"
                                name="description"
                                value={editedRole.description}
                                onChange={handleInputChange}
                                rows={4}
                            />
                            <div className="flex justify-end pt-2 border-t border-gray-100">
                                <DefaultButton variant="primary" onClick={handleSave} disabled={isSaving}>
                                    {isSaving && <IconLoader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Save Changes
                                </DefaultButton>
                            </div>
                        </div>
                    )}

                    {activeTab === 'permissions' && (
                        <div className="space-y-4 p-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-medium text-gray-900">Permission Settings</h3>
                                <p className="text-sm text-gray-500">
                                    {roleAuthorizations?.length || 0} module groups
                                </p>
                            </div>
                            <RolesAccordion
                                items={roleAuthorizations || []}
                                roleId={id as string}
                                isViewOnly={false}
                            />
                        </div>
                    )}

                    {activeTab === 'members' && (
                        <div className="space-y-4 p-6">
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900">Assigned Members</h3>
                                    <p className="text-sm text-gray-500">{role.members?.length || 0} user(s) have this role</p>
                                </div>
                                <DefaultButton
                                    variant="primary"
                                    size="sm"
                                    icon={<IconPlus size={16} />}
                                    onClick={() => setMemberModalOpen(true)}
                                >
                                    Assign Member
                                </DefaultButton>
                            </div>

                            <DataGrid
                                columns={memberColumns}
                                data={role.members || []}
                                title={`${role.name} - Members`}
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
                title="Assign Member to Role"
                maxWidth="28rem"
            >
                <div className="space-y-4">
                    <p className="text-sm text-gray-500">Select a user to add to the <strong>{role.name}</strong> role.</p>
                    <SelectInput
                        label="User"
                        options={userOptions}
                        value={selectedUser}
                        onChange={(val: any) => setSelectedUser(val)}
                        placeholder="Search users..."
                    />
                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                        <DefaultButton variant="primary" onClick={handleAddMember} disabled={!selectedUser || isSubmitting}>
                            {isSubmitting ? 'Assigning...' : 'Assign Member'}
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
                message={<>Remove <strong>{selectedMember?.first_name} {selectedMember?.last_name}</strong> from this role?</>}
                confirmLabel="Remove"
                destructive
                onConfirm={handleRemoveMember}
                onCancel={() => { setConfirmOpen(false); setSelectedMember(null); }}
                loading={isSubmitting}
            />
        </div>
    );
}
