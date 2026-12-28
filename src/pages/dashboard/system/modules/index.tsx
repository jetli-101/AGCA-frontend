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

