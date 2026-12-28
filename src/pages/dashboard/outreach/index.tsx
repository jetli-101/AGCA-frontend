import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchCampaigns, fetchCampaignStats, fetchMessages, fetchTemplates,
    createCampaign, updateCampaign, deleteCampaign, createMessage, deleteMessage,
    Campaign, OutreachMessage, EmailTemplate,
} from '@/redux/slices/outreachSlice';
import { fetchLeads } from '@/redux/slices/leadsSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import Breadcrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconTrash,
    IconSend, IconMail, IconMailOpened, IconMessage,
    IconBrandLinkedin, IconPhone, IconCheck,
    IconPlayerPlay, IconPlayerPause,
} from '@tabler/icons-react';

const STATUS_COLORS: Record<string, string> = {
    draft: 'text-gray-500',
    scheduled: 'text-blue-600',
    active: 'text-green-600',
    paused: 'text-yellow-600',
    completed: 'text-emerald-600',
    cancelled: 'text-red-600',
};

const MSG_STATUS_COLORS: Record<string, string> = {
    draft: 'text-gray-500',
    queued: 'text-blue-500',
    sent: 'text-blue-600',
    delivered: 'text-indigo-600',
    opened: 'text-green-600',
    replied: 'text-emerald-600',
    bounced: 'text-red-600',
    failed: 'text-red-500',
};

const TYPE_OPTIONS = [
    { value: 'email', label: 'Email' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'phone', label: 'Phone' },
    { value: 'multi_channel', label: 'Multi-Channel' },
];

const STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'active', label: 'Active' },
    { value: 'paused', label: 'Paused' },
    { value: 'completed', label: 'Completed' },
];

const CHANNEL_OPTIONS = [
    { value: 'email', label: 'Email' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'phone', label: 'Phone' },
    { value: 'sms', label: 'SMS' },
];

export default function OutreachPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { campaigns, campaignStats, messages, templates, loading, statsLoading } = useSelector((s: RootState) => s.outreach);
    const { leads } = useSelector((s: RootState) => s.leads);

    const [tab, setTab] = useState<'campaigns' | 'messages'>('campaigns');
    const [createCampOpen, setCreateCampOpen] = useState(false);
    const [editCampOpen, setEditCampOpen] = useState(false);
    const [viewCampOpen, setViewCampOpen] = useState(false);
    const [createMsgOpen, setCreateMsgOpen] = useState(false);
    const [viewMsgOpen, setViewMsgOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmTarget, setConfirmTarget] = useState<{ type: 'campaign' | 'message'; item: any } | null>(null);
    const [selectedCamp, setSelectedCamp] = useState<Campaign | null>(null);
    const [selectedMsg, setSelectedMsg] = useState<OutreachMessage | null>(null);
    const [form, setForm] = useState<Record<string, any>>({});

    useEffect(() => {
        dispatch(fetchCampaigns());
        dispatch(fetchCampaignStats());
        dispatch(fetchMessages());
        dispatch(fetchTemplates());
        dispatch(fetchLeads());
    }, [dispatch]);

    const templateOptions = useMemo(() => (Array.isArray(templates) ? templates : []).map((t) => ({ value: t.id, label: t.name })), [templates]);
    const leadOptions = useMemo(() => (Array.isArray(leads) ? leads : []).map((l: any) => ({ value: l.id, label: l.full_name || `${l.first_name} ${l.last_name}` })), [leads]);

    const stats = campaignStats;

    const refreshAll = () => {
        dispatch(fetchCampaigns());
        dispatch(fetchCampaignStats());
        dispatch(fetchMessages());
    };

    // Campaign columns
    const campColumns: Column[] = [
        { accessor: 'name', title: 'Campaign', sortable: true },
        { accessor: 'campaign_type', title: 'Type', sortable: true, render: (row: Campaign) => (
            <span className="text-sm capitalize">{row.campaign_type.replace('_', ' ')}</span>
        )},
        { accessor: 'status', title: 'Status', sortable: true, render: (row: Campaign) => (
            <span className={`text-sm font-medium capitalize ${STATUS_COLORS[row.status] || ''}`}>{row.status}</span>
        )},
        { accessor: 'lead_count', title: 'Leads', sortable: true },
        { accessor: 'message_count', title: 'Messages', sortable: true },
        { accessor: 'template_name', title: 'Template', sortable: true, render: (row: Campaign) => row.template_name || '-' },
        { accessor: 'created_at', title: 'Created', sortable: true, render: (row: Campaign) => new Date(row.created_at).toLocaleDateString() },
    ];

    const campActions = (row: Campaign) => (
        <>
            <button onClick={() => { setSelectedCamp(row); setViewCampOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEye size={16} /> View
            </button>
            <button onClick={() => openEditCamp(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEdit size={16} /> Edit
            </button>
            <button onClick={() => { setConfirmTarget({ type: 'campaign', item: row }); setConfirmOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                <IconTrash size={16} /> Delete
            </button>
        </>
    );

    // Message columns
    const msgColumns: Column[] = [
        { accessor: 'subject', title: 'Subject', sortable: true },
        { accessor: 'recipient_name', title: 'Recipient', sortable: true },
        { accessor: 'channel', title: 'Channel', sortable: true, render: (row: OutreachMessage) => (
            <span className="flex items-center gap-1 text-sm capitalize">
                {row.channel === 'email' && <IconMail size={14} />}
                {row.channel === 'linkedin' && <IconBrandLinkedin size={14} />}
                {row.channel === 'phone' && <IconPhone size={14} />}
                {row.channel}
            </span>
        )},
        { accessor: 'status', title: 'Status', sortable: true, render: (row: OutreachMessage) => (
            <span className={`text-sm font-medium capitalize ${MSG_STATUS_COLORS[row.status] || ''}`}>{row.status}</span>
        )},
        { accessor: 'campaign_name', title: 'Campaign', sortable: true, render: (row: OutreachMessage) => row.campaign_name || '-' },
        { accessor: 'sent_at', title: 'Sent', sortable: true, render: (row: OutreachMessage) => row.sent_at ? new Date(row.sent_at).toLocaleDateString() : '-' },
    ];

    const msgActions = (row: OutreachMessage) => (
        <>
            <button onClick={() => { setSelectedMsg(row); setViewMsgOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEye size={16} /> View
            </button>
            <button onClick={() => { setConfirmTarget({ type: 'message', item: row }); setConfirmOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                <IconTrash size={16} /> Delete
            </button>
        </>
    );

    const openEditCamp = (row: Campaign) => {
        setSelectedCamp(row);
        setForm({
            name: row.name, description: row.description,
            campaign_type: row.campaign_type, status: row.status,
            template: row.template || '',
        });
        setEditCampOpen(true);
    };

    const handleCreateCamp = async () => {
        try {
            await dispatch(createCampaign(form)).unwrap();
            toast.success('Campaign created');
            setCreateCampOpen(false);
            setForm({});
            refreshAll();
        } catch { toast.error('Failed to create campaign'); }
    };

    const handleUpdateCamp = async () => {
        if (!selectedCamp) return;
        try {
            await dispatch(updateCampaign({ id: selectedCamp.id, data: form })).unwrap();
            toast.success('Campaign updated');
            setEditCampOpen(false);
            refreshAll();
        } catch { toast.error('Failed to update campaign'); }
    };

    const handleCreateMsg = async () => {
        try {
            await dispatch(createMessage(form)).unwrap();
            toast.success('Message created');
            setCreateMsgOpen(false);
            setForm({});
            refreshAll();
        } catch { toast.error('Failed to create message'); }
    };

    const handleDelete = async () => {
        if (!confirmTarget) return;
        try {
            if (confirmTarget.type === 'campaign') {
                await dispatch(deleteCampaign(confirmTarget.item.id)).unwrap();
                toast.success('Campaign deleted');
            } else {
                await dispatch(deleteMessage(confirmTarget.item.id)).unwrap();
                toast.success('Message deleted');
            }
            setConfirmOpen(false);
            refreshAll();
        } catch { toast.error('Delete failed'); }
    };

    const CampaignForm = ({ onSubmit, submitLabel }: { onSubmit: () => void; submitLabel: string }) => (
        <div className="space-y-4">
            <TextInput label="Campaign Name" value={form.name || ''} onChange={(e: any) => setForm({ ...form, name: e.target.value })} required />
            <TextAreaInput label="Description" value={form.description || ''} onChange={(e: any) => setForm({ ...form, description: e.target.value })} rows={2} />
            <div className="grid grid-cols-2 gap-3">
                <SelectInput
                    label="Type"
                    options={TYPE_OPTIONS}
                    value={TYPE_OPTIONS.find((o) => o.value === form.campaign_type) || null}
                    onChange={(val: any) => setForm({ ...form, campaign_type: val?.value || 'email' })}
                />
                <SelectInput
                    label="Status"
                    options={STATUS_OPTIONS}
                    value={STATUS_OPTIONS.find((o) => o.value === form.status) || null}
                    onChange={(val: any) => setForm({ ...form, status: val?.value || 'draft' })}
                />
            </div>
            <SelectInput
                label="Email Template"
                options={templateOptions}
                value={templateOptions.find((o) => o.value === form.template) || null}
                onChange={(val: any) => setForm({ ...form, template: val?.value || '' })}
                isClearable
            />
            <div className="flex gap-2 pt-2 border-t border-gray-100">
                <DefaultButton variant="primary" onClick={onSubmit}>{submitLabel}</DefaultButton>
                <CancelButton onClick={() => { setCreateCampOpen(false); setEditCampOpen(false); }}>Cancel</CancelButton>
            </div>
        </div>
    );

    return (
        <div className="space-y-4">
            <Breadcrumb />

            <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-gray-900">Outreach Centre</h1>
                <div className="flex items-center gap-2">
                    {tab === 'campaigns' ? (
                        <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={() => { setForm({ campaign_type: 'email', status: 'draft' }); setCreateCampOpen(true); }}>
                            New Campaign
                        </DefaultButton>
                    ) : (
                        <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={() => { setForm({ channel: 'email' }); setCreateMsgOpen(true); }}>
                            New Message
                        </DefaultButton>
                    )}
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                <StatCard label="Campaigns" value={stats?.total_campaigns ?? 0} icon={IconSend} color="text-blue-600" />
                <StatCard label="Messages Sent" value={stats?.total_sent ?? 0} icon={IconMail} color="text-purple-600" />
                <StatCard label="Open Rate" value={`${stats?.open_rate ?? 0}%`} icon={IconMailOpened} color="text-green-600" />
                <StatCard label="Reply Rate" value={`${stats?.reply_rate ?? 0}%`} icon={IconMessage} color="text-orange-600" />
                <StatCard label="Active" value={stats?.active ?? 0} icon={IconPlayerPlay} color="text-cyan-600" />
            </div>

            {/* Tabs */}
            <div className="flex gap-1 border-b border-gray-100">
                <button onClick={() => setTab('campaigns')} className={`px-4 py-2 text-sm font-medium ${tab === 'campaigns' ? 'border-b-2 border-orange-600 text-orange-600' : 'text-gray-500'}`}>
                    Campaigns ({campaigns.length})
                </button>
                <button onClick={() => setTab('messages')} className={`px-4 py-2 text-sm font-medium ${tab === 'messages' ? 'border-b-2 border-orange-600 text-orange-600' : 'text-gray-500'}`}>
                    Messages ({messages.length})
                </button>
            </div>

            {tab === 'campaigns' ? (
                <DataGrid
                    title="Campaigns"
                    columns={campColumns}
                    data={campaigns}
                    searchable
                    sortable
                    paginate
                    rowsPerPage={15}
                    exportable
                    printable
                    actions={campActions}
                    loading={loading}
                    onRefresh={refreshAll}
                    onRowClick={(row: Campaign) => { setSelectedCamp(row); setViewCampOpen(true); }}
                    emptyMessage="No campaigns found"
                />
            ) : (
                <DataGrid
                    title="Messages"
                    columns={msgColumns}
                    data={messages}
                    searchable
                    sortable
                    paginate
                    rowsPerPage={15}
                    exportable
                    printable
                    actions={msgActions}
                    loading={loading}
                    onRefresh={refreshAll}
                    onRowClick={(row: OutreachMessage) => { setSelectedMsg(row); setViewMsgOpen(true); }}
                    emptyMessage="No messages found"
                />
            )}

            {/* Create Campaign */}
            <Modal isOpen={createCampOpen} onClose={() => setCreateCampOpen(false)} title="Create Campaign" maxWidth="550px">
                <CampaignForm onSubmit={handleCreateCamp} submitLabel="Create Campaign" />
            </Modal>

            {/* Edit Campaign */}
            <Modal isOpen={editCampOpen} onClose={() => setEditCampOpen(false)} title="Edit Campaign" maxWidth="550px">
                <CampaignForm onSubmit={handleUpdateCamp} submitLabel="Save Changes" />
            </Modal>

            {/* View Campaign */}
            <Modal isOpen={viewCampOpen} onClose={() => setViewCampOpen(false)} title="Campaign Details" maxWidth="600px" showClose>
                {selectedCamp && (
                    <div className="space-y-4">
                        <div className="flex items-start justify-between">
                            <h3 className="text-lg font-bold text-gray-900">{selectedCamp.name}</h3>
                            <span className={`text-sm font-medium capitalize ${STATUS_COLORS[selectedCamp.status] || ''}`}>{selectedCamp.status}</span>
                        </div>
                        {selectedCamp.description && <p className="text-sm text-gray-500">{selectedCamp.description}</p>}
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            <DetailField label="Type" value={selectedCamp.campaign_type.replace('_', ' ')} />
                            <DetailField label="Template" value={selectedCamp.template_name || '-'} />
                            <DetailField label="Leads" value={String(selectedCamp.lead_count)} />
                            <DetailField label="Messages" value={String(selectedCamp.message_count)} />
                            <DetailField label="Created By" value={selectedCamp.created_by_name || '-'} />
                            <DetailField label="Created" value={new Date(selectedCamp.created_at).toLocaleDateString()} />
                            {selectedCamp.started_at && <DetailField label="Started" value={new Date(selectedCamp.started_at).toLocaleDateString()} />}
                            {selectedCamp.completed_at && <DetailField label="Completed" value={new Date(selectedCamp.completed_at).toLocaleDateString()} />}
                        </div>
                    </div>
                )}
            </Modal>

            {/* Create Message */}
            <Modal isOpen={createMsgOpen} onClose={() => setCreateMsgOpen(false)} title="Create Message" maxWidth="550px">
                <div className="space-y-4">
                    <SelectInput
                        label="Channel"
                        options={CHANNEL_OPTIONS}
                        value={CHANNEL_OPTIONS.find((o) => o.value === form.channel) || null}
                        onChange={(val: any) => setForm({ ...form, channel: val?.value || 'email' })}
                    />
                    <SelectInput
                        label="Lead"
                        options={leadOptions}
                        value={leadOptions.find((o) => o.value === form.lead) || null}
                        onChange={(val: any) => setForm({ ...form, lead: val?.value || '' })}
                        isClearable
                        isSearchable
                    />
                    <TextInput label="Recipient Name" value={form.recipient_name || ''} onChange={(e: any) => setForm({ ...form, recipient_name: e.target.value })} />
                    <TextInput label="Recipient Email" value={form.recipient_email || ''} onChange={(e: any) => setForm({ ...form, recipient_email: e.target.value })} />
                    <TextInput label="Subject" value={form.subject || ''} onChange={(e: any) => setForm({ ...form, subject: e.target.value })} required />
                    <TextAreaInput label="Body" value={form.body || ''} onChange={(e: any) => setForm({ ...form, body: e.target.value })} rows={4} />
                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                        <DefaultButton variant="primary" onClick={handleCreateMsg}>Create Message</DefaultButton>
                        <CancelButton onClick={() => setCreateMsgOpen(false)}>Cancel</CancelButton>
                    </div>
                </div>
            </Modal>

            {/* View Message */}
            <Modal isOpen={viewMsgOpen} onClose={() => setViewMsgOpen(false)} title="Message Details" maxWidth="600px" showClose>
                {selectedMsg && (
                    <div className="space-y-4">
                        <div className="flex items-start justify-between">
                            <h3 className="text-lg font-bold text-gray-900">{selectedMsg.subject || 'No Subject'}</h3>
                            <span className={`text-sm font-medium capitalize ${MSG_STATUS_COLORS[selectedMsg.status] || ''}`}>{selectedMsg.status}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            <DetailField label="Channel" value={selectedMsg.channel} />
                            <DetailField label="Recipient" value={selectedMsg.recipient_name || '-'} />
                            <DetailField label="Email" value={selectedMsg.recipient_email || '-'} />
                            <DetailField label="Campaign" value={selectedMsg.campaign_name || '-'} />
                            <DetailField label="Lead" value={selectedMsg.lead_name || '-'} />
                            <DetailField label="Sent By" value={selectedMsg.sent_by_name || '-'} />
                            <DetailField label="Sent" value={selectedMsg.sent_at ? new Date(selectedMsg.sent_at).toLocaleDateString() : '-'} />
                            {selectedMsg.opened_at && <DetailField label="Opened" value={new Date(selectedMsg.opened_at).toLocaleDateString()} />}
                            {selectedMsg.replied_at && <DetailField label="Replied" value={new Date(selectedMsg.replied_at).toLocaleDateString()} />}
                        </div>
                        {selectedMsg.body && (
                            <div>
                                <p className="mb-1 text-xs font-medium text-gray-400">Body</p>
                                <div className="rounded-lg border border-gray-100 p-3 text-sm text-gray-700 whitespace-pre-wrap">{selectedMsg.body}</div>
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            {/* Delete Confirm */}
            <ConfirmDialog
                open={confirmOpen}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={handleDelete}
                title={`Delete ${confirmTarget?.type === 'campaign' ? 'Campaign' : 'Message'}`}
                message={`Are you sure you want to delete "${confirmTarget?.type === 'campaign' ? confirmTarget?.item?.name : confirmTarget?.item?.subject}"?`}
                destructive
            />
        </div>
    );
}

function StatCard({ label, value, icon: Icon, color = 'text-gray-400' }: { label: string; value: string | number; icon: any; color?: string }) {
    return (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
                <Icon size={18} className={color} />
            </div>
            <p className="text-xl font-bold text-gray-900">{value}</p>
            <p className="mt-0.5 text-xs text-gray-500">{label}</p>
        </div>
    );
}

function DetailField({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="text-xs font-medium text-gray-400">{label}</p>
            <p className="mt-0.5 text-sm font-medium text-gray-800">{value}</p>
        </div>
    );
}
