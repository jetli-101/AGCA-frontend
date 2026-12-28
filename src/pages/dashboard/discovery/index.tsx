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

            <DataGrid
                columns={columns}
                data={list}
                title="Discovered Businesses"
                loading={loading}
                onRefresh={() => { dispatch(fetchDiscoveries()); dispatch(fetchDiscoveryStats()); }}
                actions={actions}
                idAccessor="id"
            />

            {/* Create Modal */}
            <Modal isOpen={formOpen} onClose={() => { setFormOpen(false); resetForm(); }} title="Add Discovered Business" maxWidth="44rem">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <TextInput label="Business Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Company name" required />
                    <div className="grid grid-cols-2 gap-4">
                        <TextInput label="Website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://..." />
                        <SelectInput label="Industry" options={INDUSTRY_OPTIONS} value={INDUSTRY_OPTIONS.find((o) => o.value === form.industry) || null} onChange={(opt: any) => setForm({ ...form, industry: opt?.value || '' })} placeholder="Select industry..." />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <TextInput label="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="Country" required />
                        <TextInput label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <TextInput label="Discovery Source" value={form.discovery_source} onChange={(e) => setForm({ ...form, discovery_source: e.target.value })} placeholder="e.g. Google, LinkedIn..." />
                        <TextInput label="Opportunity Score (0-100)" type="number" value={form.opportunity_score} onChange={(e) => setForm({ ...form, opportunity_score: parseInt(e.target.value) || 0 })} />
                    </div>
                    <TextAreaInput label="Opportunity Summary" value={form.opportunity_summary} onChange={(e) => setForm({ ...form, opportunity_summary: e.target.value })} placeholder="What technology opportunities exist..." />

                    <p className="text-xs font-semibold uppercase text-gray-400 pt-2">Contact</p>
                    <div className="grid grid-cols-3 gap-4">
                        <TextInput label="Name" value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} placeholder="Contact name" />
                        <TextInput label="Email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} placeholder="email@company.com" />
                        <TextInput label="Role" value={form.contact_role} onChange={(e) => setForm({ ...form, contact_role: e.target.value })} placeholder="CEO, CTO..." />
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                        <DefaultButton variant="primary" type="submit" disabled={submitting}>
                            {submitting ? 'Saving...' : 'Add Business'}
                        </DefaultButton>
                        <CancelButton onClick={() => { setFormOpen(false); resetForm(); }}>Cancel</CancelButton>
                    </div>
                </form>
            </Modal>

            {/* View Modal */}
            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Business Details" maxWidth="48rem">
                {(business || selected) && (() => {
                    const b = business || selected!;
                    return (
                        <div className="space-y-5">
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gray-200">
                                    <IconBuilding size={24} className="text-gray-400" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">{b.name}</h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className={`text-xs font-semibold uppercase ${STATUS_COLORS[b.status]}`}>{b.status.replace(/_/g, ' ')}</span>
                                        <span className="text-gray-300">|</span>
                                        <span className="text-xs text-gray-500">{b.industry}</span>
                                        <span className="text-gray-300">|</span>
                                        <span className="text-xs text-gray-500">{b.city}, {b.country}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <p className="text-xs font-medium text-gray-400">Opportunity Score</p>
                                    <p className="text-2xl font-bold" style={{ color: scoreColor(b.opportunity_score) }}>{b.opportunity_score}/100</p>
                                    <p className="text-xs font-semibold" style={{ color: scoreColor(b.opportunity_score) }}>{scoreLabel(b.opportunity_score)}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-gray-400">Website Quality</p>
                                    <p className={`text-sm font-bold uppercase ${WEBSITE_QUALITY_COLORS[b.website_quality]}`}>{b.has_website ? b.website_quality : 'No Website'}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-gray-400">Source</p>
                                    <p className="text-sm text-gray-700">{b.discovery_source || '—'}</p>
                                    {b.discovered_by_agent && <p className="text-xs text-purple-500">AI: {b.agent_name}</p>}
                                </div>
                            </div>

                            {b.opportunity_summary && (
                                <div>
                                    <p className="text-xs font-semibold uppercase text-gray-400 mb-1">Opportunity Summary</p>
                                    <p className="text-sm text-gray-700">{b.opportunity_summary}</p>
                                </div>
                            )}

                            {b.technology_gaps && b.technology_gaps.length > 0 && (
                                <div>
                                    <p className="text-xs font-semibold uppercase text-gray-400 mb-2">Technology Gaps</p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {b.technology_gaps.map((gap: string) => (
                                            <span key={gap} className="rounded-full border border-red-200 px-2.5 py-0.5 text-xs text-red-600">{gap.replace(/_/g, ' ')}</span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {b.recommended_services && b.recommended_services.length > 0 && (
                                <div>
                                    <p className="text-xs font-semibold uppercase text-gray-400 mb-2">Recommended Services</p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {b.recommended_services.map((svc: string) => (
                                            <span key={svc} className="rounded-full border border-green-200 px-2.5 py-0.5 text-xs text-green-600">{svc}</span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {b.buying_signals && b.buying_signals.length > 0 && (
                                <div>
                                    <p className="text-xs font-semibold uppercase text-gray-400 mb-2">Buying Signals</p>
                                    <div className="space-y-2">
                                        {b.buying_signals.map((sig: any) => (
                                            <div key={sig.id} className="flex items-start gap-3 rounded-lg border border-gray-100 p-3">
                                                <IconCellSignal4 size={16} className={sig.confidence === 'high' ? 'text-green-500' : sig.confidence === 'medium' ? 'text-yellow-500' : 'text-gray-400'} />
                                                <div>
                                                    <p className="text-sm font-medium text-gray-800">{sig.description}</p>
                                                    <div className="flex gap-2 mt-0.5">
                                                        <span className="text-xs text-gray-400">{sig.signal_type.replace(/_/g, ' ')}</span>
                                                        <span className="text-xs font-semibold uppercase text-gray-500">{sig.confidence}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {b.website_analysis && (
                                <div>
                                    <p className="text-xs font-semibold uppercase text-gray-400 mb-2">Website Analysis</p>
                                    <div className="rounded-lg border border-gray-100 p-3 space-y-2">
                                        <div className="grid grid-cols-4 gap-3 text-xs">
                                            <div><span className="text-gray-400">Responsive:</span> <span className={b.website_analysis.is_responsive ? 'text-green-600' : 'text-red-600'}>{b.website_analysis.is_responsive ? 'Yes' : 'No'}</span></div>
                                            <div><span className="text-gray-400">SSL:</span> <span className={b.website_analysis.has_ssl ? 'text-green-600' : 'text-red-600'}>{b.website_analysis.has_ssl ? 'Yes' : 'No'}</span></div>
                                            <div><span className="text-gray-400">Performance:</span> <span className="text-gray-700">{b.website_analysis.performance_score}/100</span></div>
                                            <div><span className="text-gray-400">Design:</span> <span className={WEBSITE_QUALITY_COLORS[b.website_analysis.design_quality]}>{b.website_analysis.design_quality}</span></div>
                                        </div>
                                        {b.website_analysis.findings && <p className="text-sm text-gray-600">{b.website_analysis.findings}</p>}
                                        {b.website_analysis.missing_features?.length > 0 && (
                                            <div className="flex flex-wrap gap-1">
                                                {b.website_analysis.missing_features.map((f: string) => (
                                                    <span key={f} className="rounded border border-orange-200 px-2 py-0.5 text-xs text-orange-600">{f}</span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {(b.contact_name || b.contact_email) && (
                                <div>
                                    <p className="text-xs font-semibold uppercase text-gray-400 mb-2">Decision Maker</p>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div><p className="text-xs text-gray-400">Name</p><p className="text-sm text-gray-800">{b.contact_name || '—'}</p></div>
                                        <div><p className="text-xs text-gray-400">Email</p><p className="text-sm text-gray-800">{b.contact_email || '—'}</p></div>
                                        <div><p className="text-xs text-gray-400">Role</p><p className="text-sm text-gray-800">{b.contact_role || '—'}</p></div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })()}
            </Modal>

            <ConfirmDialog
                open={confirmOpen}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={handleDelete}
                title="Delete Business"
                message={`Are you sure you want to delete "${selected?.name}"?`}
                destructive
            />
        </div>
    );
}

function StatCard({ label, value, icon: Icon, alert, color = 'text-gray-400' }: { label: string; value: string | number; icon: any; alert?: boolean; color?: string }) {
    return (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
                <Icon size={18} className={alert ? 'text-red-500' : color} />
            </div>
            <p className={`text-xl font-bold ${alert ? 'text-red-600' : 'text-gray-900'}`}>{value}</p>
            <p className="mt-0.5 text-xs text-gray-500">{label}</p>
        </div>
    );
}
