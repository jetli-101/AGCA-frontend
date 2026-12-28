import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAllModules, createModule, deleteModule } from '@/redux/slices/modulesSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, TextAreaInput, SelectInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEye, IconPencil, IconTrash,
    IconCircleCheckFilled, IconCircleXFilled,
    IconFolder, IconFile, IconHierarchy2, IconApps,
} from '@tabler/icons-react';

export default function ModulesManagement() {
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    const { modules, loading } = useSelector((state: RootState) => state.modules);

    const [formOpen, setFormOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [selectedModule, setSelectedModule] = useState<any>(null);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        name: '', text_id: '', description: '', header: '',
        url_path: '', icon: '', order_no: 0, parent: '',
        is_active: true, is_non_module: false,
    });

    useEffect(() => { dispatch(fetchAllModules()); }, [dispatch]);

    const moduleList = Array.isArray(modules) ? modules : [];

    const analytics = useMemo(() => {
        const active = moduleList.filter((m) => m.is_active);
        const parents = moduleList.filter((m) => !m.parent);
        const children = moduleList.filter((m) => m.parent);
        return { total: moduleList.length, active: active.length, parents: parents.length, children: children.length };
    }, [moduleList]);

    const parentOptions = moduleList
        .filter((m) => !m.parent)
        .map((m) => ({ value: m.id, label: m.name }));

    const resetForm = () => {
        setForm({ name: '', text_id: '', description: '', header: '', url_path: '', icon: '', order_no: 0, parent: '', is_active: true, is_non_module: false });
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await dispatch(createModule({
                ...form,
                parent: form.parent || null,
                order_no: Number(form.order_no),
            } as any)).unwrap();
            toast.success('Module created');
            setFormOpen(false);
            resetForm();
            dispatch(fetchAllModules());
        } catch (err: any) {
            toast.error(typeof err === 'string' ? err : 'Failed to create module');
        } finally { setSubmitting(false); }
    };

    const handleDelete = async () => {
        if (!selectedModule) return;
        setSubmitting(true);
        try {
            await dispatch(deleteModule(selectedModule.id)).unwrap();
            toast.success('Module deleted');
            dispatch(fetchAllModules());
        } catch { toast.error('Failed to delete module'); }
        finally { setSubmitting(false); setConfirmOpen(false); setSelectedModule(null); }
    };

    const getParentName = (parentId: string | null) => {
        if (!parentId) return null;
        const parent = moduleList.find((m) => m.id === parentId);
        return parent?.name || null;
    };

    const columns: Column[] = [
        {
            accessor: 'name', title: 'Module Name',
            render: (row) => (
                <div>
                    <div className="flex items-center gap-2">
                        {!row.parent ? <IconFolder size={16} className="text-orange-500" /> : <IconFile size={16} className="text-gray-400" />}
                        <span className="font-semibold text-gray-800">{row.name}</span>
                    </div>
                    {row.parent && (
                        <span className="ml-6 text-xs text-gray-400">Parent: {getParentName(row.parent)}</span>
                    )}
                </div>
            ),
        },
        {
            accessor: 'text_id', title: 'Text ID',
            render: (row) => <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">{row.text_id}</code>,
        },
        {
            accessor: 'url_path', title: 'URL Path',
            render: (row) => row.url_path
                ? <code className="text-xs text-blue-600">{row.url_path}</code>
                : <span className="text-xs text-gray-400">—</span>,
        },
        {
            accessor: 'icon', title: 'Icon',
            render: (row) => row.icon
                ? <code className="rounded bg-gray-50 px-1.5 py-0.5 text-xs text-gray-600">{row.icon}</code>
                : <span className="text-xs text-gray-400">—</span>,
        },
        {
            accessor: 'order_no', title: 'Order',
            render: (row) => <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">#{row.order_no}</span>,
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
                onClick={() => { setSelectedModule(row); setConfirmOpen(true); }}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
            >
                <IconTrash size={16} /> Delete
            </button>
        </>
    );

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Modules Management</h1>
                <p className="mt-1 text-sm text-gray-500">View and manage all system modules.</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-3 flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">Total Modules</span>
                        <IconApps size={20} className="text-gray-400" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{analytics.total}</p>
                </div>
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-3 flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">Active Modules</span>
                        <IconCircleCheckFilled size={20} className="text-green-400" />
                    </div>
                    <p className="text-2xl font-bold text-green-600">{analytics.active}</p>
                </div>
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-3 flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">Parent Modules</span>
                        <IconFolder size={20} className="text-orange-400" />
                    </div>
                    <p className="text-2xl font-bold text-orange-600">{analytics.parents}</p>
                </div>
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-3 flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">Child Modules</span>
                        <IconFile size={20} className="text-blue-400" />
                    </div>
                    <p className="text-2xl font-bold text-blue-600">{analytics.children}</p>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={() => setFormOpen(true)}>Add Module</DefaultButton>
                <DefaultButton variant="outline" size="sm" icon={<IconHierarchy2 size={16} />} onClick={() => router.push('/dashboard/system/modules/tree')}>Tree View</DefaultButton>
            </div>

            <DataGrid columns={columns} data={moduleList} title="System Modules" loading={loading} onRefresh={() => dispatch(fetchAllModules())} actions={actions} idAccessor="id" />

            <Modal isOpen={formOpen} onClose={() => { setFormOpen(false); resetForm(); }} title="Create Module" maxWidth="36rem">
                <form onSubmit={handleCreate} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <TextInput
                            label="Module Name"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value, text_id: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                            placeholder="e.g. Lead Management"
                            required
                        />
                        <TextInput
                            label="Text ID"
                            value={form.text_id}
                            onChange={(e) => setForm({ ...form, text_id: e.target.value })}
                            placeholder="e.g. lead_management"
                            required
                        />
                    </div>
                    <TextAreaInput
                        label="Description"
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        placeholder="Module description..."
                    />
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <SelectInput
                            label="Parent Module"
                            options={parentOptions}
                            value={parentOptions.find((o) => o.value === form.parent) || null}
                            onChange={(val: any) => setForm({ ...form, parent: val?.value || '' })}
                            placeholder="None (root module)"
                            isClearable
                        />
                        <TextInput
                            label="Header"
                            value={form.header}
                            onChange={(e) => setForm({ ...form, header: e.target.value })}
                            placeholder="Sidebar section header"
                        />
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <TextInput
                            label="URL Path"
                            value={form.url_path}
                            onChange={(e) => setForm({ ...form, url_path: e.target.value })}
                            placeholder="/dashboard/..."
                        />
                        <TextInput
                            label="Icon"
                            value={form.icon}
                            onChange={(e) => setForm({ ...form, icon: e.target.value })}
                            placeholder="e.g. IconUsers"
                        />
                        <TextInput
                            label="Order"
                            type="number"
                            value={String(form.order_no)}
                            onChange={(e) => setForm({ ...form, order_no: Number(e.target.value) })}
                        />
                    </div>
                    <div className="flex gap-2 border-t border-gray-100 pt-2">
                        <DefaultButton type="submit" variant="primary" disabled={submitting}>{submitting ? 'Creating...' : 'Create Module'}</DefaultButton>
                        <CancelButton onClick={() => { setFormOpen(false); resetForm(); }}>Cancel</CancelButton>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                open={confirmOpen}
                title="Delete Module"
                message={<>Are you sure you want to delete <strong>{selectedModule?.name}</strong>? This will also remove child modules.</>}
                confirmLabel="Delete"
                destructive
                onConfirm={handleDelete}
                onCancel={() => { setConfirmOpen(false); setSelectedModule(null); }}
                loading={submitting}
            />
        </div>
    );
}
