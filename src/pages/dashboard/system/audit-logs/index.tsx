import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAuditLogs, fetchAuditLogStats } from '@/redux/slices/auditLogSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import BreadCrumb from '@/components/BreadCrumb';
import { DefaultButton } from '@/components/Buttons';
import { SelectInput } from '@/components/Forms';
import Tab from '@/components/Tab';
import {
    IconClock, IconDatabase, IconUser, IconEye,
    IconActivity, IconShieldCheck, IconFileAnalytics, IconLoader2,
    IconFilter, IconX, IconUsers, IconCategory, IconCalendar,
    IconArrowUp, IconArrowDown,
} from '@tabler/icons-react';
import {
    BarChart, Bar, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

const SERIES_BLUE = '#257de0';
const SERIES_ORANGE = '#f47230';
const SERIES_AQUA = '#00b894';

const ACTION_ICONS: Record<string, string> = {
    create: 'text-green-600',
    update: 'text-blue-600',
    delete: 'text-red-600',
    login: 'text-purple-600',
    logout: 'text-gray-500',
    password_change: 'text-yellow-600',
    role_change: 'text-orange-600',
    permission_change: 'text-indigo-600',
    export: 'text-teal-600',
    system: 'text-gray-500',
};

const ACTION_OPTIONS = [
    { value: 'create', label: 'Create' },
    { value: 'update', label: 'Update' },
    { value: 'delete', label: 'Delete' },
    { value: 'login', label: 'Login' },
    { value: 'logout', label: 'Logout' },
    { value: 'password_change', label: 'Password Change' },
    { value: 'role_change', label: 'Role Change' },
    { value: 'permission_change', label: 'Permission Change' },
    { value: 'system', label: 'System' },
];

function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit',
    });
}

function formatTimeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatActionLabel(action: string) {
    return action.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function AuditLogsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { logs, stats, loading } = useSelector((state: RootState) => state.auditLogs);

    const [viewOpen, setViewOpen] = useState(false);
    const [selectedLog, setSelectedLog] = useState<any>(null);
    const [filterAction, setFilterAction] = useState<any>(null);
    const [filterEntity, setFilterEntity] = useState('');
    const [activeTab, setActiveTab] = useState('logs');

    useEffect(() => {
        dispatch(fetchAuditLogs(undefined));
        dispatch(fetchAuditLogStats());
    }, [dispatch]);

    const handleFilter = () => {
        const params: Record<string, string> = {};
        if (filterAction) params.action_type = filterAction.value;
        if (filterEntity) params.entity_name = filterEntity;
        dispatch(fetchAuditLogs(params));
    };

    const clearFilters = () => {
        setFilterAction(null);
        setFilterEntity('');
        dispatch(fetchAuditLogs(undefined));
    };

    const handleRefresh = () => {
        clearFilters();
        dispatch(fetchAuditLogStats());
    };

    const logList = Array.isArray(logs) ? logs : [];

    const entityOptions = useMemo(() => {
        const entities = new Set(logList.map((l: any) => l.entity_name).filter(Boolean));
        return Array.from(entities).map((e) => ({ value: e, label: e }));
    }, [logList]);

    const tabs = [
        { id: 'logs', label: 'All Logs' },
        { id: 'analytics', label: 'Analytics' },
        { id: 'users', label: 'User Activity' },
    ];

    const columns: Column[] = [
        {
            accessor: 'user_name', title: 'User',
            render: (row: any) => (
                <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200">
                        <IconUser className="h-3.5 w-3.5 text-gray-400" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-800">{row.user_name}</p>
                        {row.user_email && <p className="text-xs text-gray-400">{row.user_email}</p>}
                    </div>
                </div>
            ),
        },
        {
            accessor: 'action_type', title: 'Action',
            render: (row: any) => (
                <span className={`text-xs font-semibold uppercase ${ACTION_ICONS[row.action_type] || 'text-gray-500'}`}>
                    {formatActionLabel(row.action_type)}
                </span>
            ),
        },
        {
            accessor: 'entity_name', title: 'Entity',
            render: (row: any) => (
                <div>
                    <span className="text-sm font-medium text-gray-700">{row.entity_name}</span>
                    {row.entity_id && <span className="ml-1.5 text-xs text-gray-400">#{row.entity_id.substring(0, 8)}</span>}
                </div>
            ),
        },
        {
            accessor: 'description', title: 'Description',
            render: (row: any) => <span className="max-w-xs truncate text-sm text-gray-500">{row.description || '—'}</span>,
        },
        {
            accessor: 'ip_address', title: 'IP',
            render: (row: any) => <code className="text-xs text-gray-500">{row.ip_address || '—'}</code>,
        },
        {
            accessor: 'created_at', title: 'Time',
            render: (row: any) => (
                <div>
                    <p className="text-sm text-gray-600">{formatTimeAgo(row.created_at)}</p>
                    <p className="text-[10px] text-gray-400">{formatDate(row.created_at)}</p>
                </div>
            ),
        },
    ];

    const actions = (row: any) => (
        <button
            onClick={() => { setSelectedLog(row); setViewOpen(true); }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
            <IconEye size={16} /> View Details
        </button>
    );

