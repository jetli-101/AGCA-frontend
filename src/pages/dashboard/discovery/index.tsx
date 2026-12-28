import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchDiscoveries, fetchDiscoveryStats, fetchDiscoveryById,
    createDiscovery, deleteDiscovery,
    DiscoveredBusiness,
} from '@/redux/slices/discoverySlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEye, IconTrash,
    IconWorld, IconTarget, IconBulb, IconAlertTriangle,
    IconRobot, IconBuilding, IconGlobe, IconCellSignal4,
} from '@tabler/icons-react';

const STATUS_COLORS: Record<string, string> = {
    new: 'text-blue-600',
    researching: 'text-yellow-600',
    qualified: 'text-green-600',
    converted: 'text-emerald-600',
    rejected: 'text-red-600',
    duplicate: 'text-gray-400',
};

const WEBSITE_QUALITY_COLORS: Record<string, string> = {
    good: 'text-green-600',
    average: 'text-yellow-600',
    poor: 'text-red-600',
    none: 'text-gray-400',
};

const STATUS_OPTIONS = [
    { value: 'new', label: 'New' },
    { value: 'researching', label: 'Researching' },
    { value: 'qualified', label: 'Qualified' },
    { value: 'converted', label: 'Converted to Lead' },
    { value: 'rejected', label: 'Rejected' },
];

const INDUSTRY_OPTIONS = [
    { value: 'Hotels & Hospitality', label: 'Hotels & Hospitality' },
    { value: 'Restaurants & Food', label: 'Restaurants & Food' },
    { value: 'Healthcare', label: 'Healthcare' },
    { value: 'Real Estate', label: 'Real Estate' },
    { value: 'Logistics & Transport', label: 'Logistics & Transport' },
    { value: 'Education & Training', label: 'Education & Training' },
    { value: 'Travel & Tourism', label: 'Travel & Tourism' },
    { value: 'Retail & E-commerce', label: 'Retail & E-commerce' },
    { value: 'Construction', label: 'Construction' },
    { value: 'Fitness & Wellness', label: 'Fitness & Wellness' },
    { value: 'Beauty & Personal Care', label: 'Beauty & Personal Care' },
    { value: 'Professional Services', label: 'Professional Services' },
    { value: 'Financial Services', label: 'Financial Services' },
    { value: 'Startups & Tech', label: 'Startups & Tech' },
    { value: 'Recruitment', label: 'Recruitment' },
    { value: 'Manufacturing', label: 'Manufacturing' },
    { value: 'Automotive', label: 'Automotive' },
];

const emptyForm = {
    name: '', website: '', industry: '', country: '', city: '',
    description: '', status: 'new', business_size: '',
    has_website: true, website_quality: 'average',
    discovery_source: '', opportunity_score: 0, opportunity_summary: '',
    contact_name: '', contact_email: '', contact_role: '',
};

export default function DiscoveryPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { businesses, business, stats, loading } = useSelector((state: RootState) => state.discovery);

    const [formOpen, setFormOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [selected, setSelected] = useState<DiscoveredBusiness | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        dispatch(fetchDiscoveries());
        dispatch(fetchDiscoveryStats());
    }, [dispatch]);

    const list = useMemo(() => (Array.isArray(businesses) ? businesses : []), [businesses]);

    const analytics = useMemo(() => ({
        total: stats?.total ?? list.length,
        qualified: stats?.qualified ?? 0,
        signals: stats?.total_signals ?? 0,
        avgScore: stats?.avg_opportunity_score ?? 0,
    }), [stats, list]);

    const resetForm = () => setForm(emptyForm);

    const openCreate = () => { resetForm(); setFormOpen(true); };

    const openView = (b: DiscoveredBusiness) => {
        setSelected(b);
        dispatch(fetchDiscoveryById(b.id));
        setViewOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await dispatch(createDiscovery(form)).unwrap();
            toast.success('Business added');
            setFormOpen(false);
            resetForm();
            dispatch(fetchDiscoveries());
            dispatch(fetchDiscoveryStats());
        } catch (err: any) {
            const msg = typeof err === 'object' ? Object.values(err).flat().join(', ') : String(err);
            toast.error(msg || 'Failed');
        }
        setSubmitting(false);
    };

    const handleDelete = async () => {
        if (!selected) return;
        try {
            await dispatch(deleteDiscovery(selected.id)).unwrap();
            toast.success('Deleted');
            dispatch(fetchDiscoveryStats());
        } catch { toast.error('Failed to delete'); }
        setConfirmOpen(false);
        setSelected(null);
    };

    const scoreColor = (score: number) => {
        if (score >= 80) return '#16a34a';
        if (score >= 60) return '#f59e0b';
        if (score >= 40) return '#3b82f6';
        return '#6b7280';
    };

    const scoreLabel = (score: number) => {
        if (score >= 80) return 'HOT';
        if (score >= 60) return 'HIGH';
        if (score >= 40) return 'MOD';
        return 'LOW';
    };

    const columns: Column[] = [
        {
            accessor: 'name', title: 'Business',
            render: (row: DiscoveredBusiness) => (
                <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200">
                        {row.discovered_by_agent ? <IconRobot size={14} className="text-purple-400" /> : <IconBuilding size={14} className="text-gray-400" />}
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-800">{row.name}</p>
                        <p className="text-xs text-gray-400">{row.industry}</p>
                    </div>
                </div>
            ),
        },
        {
            accessor: 'country', title: 'Location',
            render: (row: DiscoveredBusiness) => (
                <span className="text-xs text-gray-600">{[row.city, row.country].filter(Boolean).join(', ')}</span>
            ),
        },
        {
            accessor: 'status', title: 'Status',
            render: (row: DiscoveredBusiness) => (
                <span className={`text-xs font-semibold uppercase ${STATUS_COLORS[row.status] || 'text-gray-500'}`}>
                    {row.status.replace(/_/g, ' ')}
                </span>
            ),
        },
        {
            accessor: 'opportunity_score', title: 'Score',
            render: (row: DiscoveredBusiness) => (
                <div className="flex items-center gap-2">
                    <div className="h-1.5 w-12 overflow-hidden rounded-full bg-gray-100">
                        <div className="h-full rounded-full" style={{ width: `${row.opportunity_score}%`, backgroundColor: scoreColor(row.opportunity_score) }} />
                    </div>
                    <span className="text-xs font-bold" style={{ color: scoreColor(row.opportunity_score) }}>
                        {row.opportunity_score} {scoreLabel(row.opportunity_score)}
                    </span>
                </div>
            ),
        },
        {
            accessor: 'website_quality', title: 'Website',
            render: (row: DiscoveredBusiness) => (
                <span className={`text-xs font-semibold uppercase ${WEBSITE_QUALITY_COLORS[row.website_quality] || 'text-gray-500'}`}>
                    {row.has_website ? row.website_quality : 'None'}
                </span>
            ),
        },
        {
            accessor: 'signal_count', title: 'Signals',
            render: (row: DiscoveredBusiness) => (
                <span className={`text-sm font-medium ${row.signal_count > 0 ? 'text-orange-600' : 'text-gray-400'}`}>
                    {row.signal_count}
                </span>
            ),
        },
        {
            accessor: 'discovery_source', title: 'Source',
            render: (row: DiscoveredBusiness) => (
                <span className="text-xs text-gray-500">{row.discovery_source || '—'}</span>
            ),
        },
    ];

    const actions = (row: DiscoveredBusiness) => (
        <>
            <button onClick={() => openView(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEye size={16} /> View
            </button>
            <button onClick={() => { setSelected(row); setConfirmOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                <IconTrash size={16} /> Delete
            </button>
        </>
    );

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Business Discovery</h1>
                    <p className="mt-1 text-sm text-gray-500">Discover and qualify businesses worldwide that need technology solutions.</p>
                </div>
                <div className="flex gap-2">
                    <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={openCreate}>
                        Add Business
                    </DefaultButton>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Discovered" value={analytics.total} icon={IconGlobe} color="text-blue-600" />
                <StatCard label="Qualified" value={analytics.qualified} icon={IconTarget} color="text-green-600" />
                <StatCard label="Buying Signals" value={analytics.signals} icon={IconCellSignal4} color="text-orange-600" />
                <StatCard label="Avg Score" value={analytics.avgScore} icon={IconBulb} color="text-purple-600" />
            </div>

