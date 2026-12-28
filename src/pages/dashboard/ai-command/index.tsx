import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAgents, fetchAgentStats } from '@/redux/slices/agentsSlice';
import { fetchDiscoveryStats } from '@/redux/slices/discoverySlice';
import { fetchLeadStats } from '@/redux/slices/leadsSlice';
import BreadCrumb from '@/components/BreadCrumb';
import DefaultButton from '@/components/Buttons/DefaultButton';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';
import {
    IconBrain, IconRobot, IconBolt, IconActivity,
    IconCircleCheck, IconAlertTriangle, IconPlayerPlay,
    IconPlayerPause, IconCircleDot, IconRefresh,
    IconSearch, IconWorld, IconTarget, IconMail,
    IconMessage, IconStar, IconClock,
} from '@tabler/icons-react';

const STATUS_DOT: Record<string, string> = {
    running: 'bg-green-500',
    idle: 'bg-blue-400',
    paused: 'bg-yellow-500',
    error: 'bg-red-500',
    disabled: 'bg-gray-300',
};

const CYCLES = [
    { key: 'discovery', label: 'Run Discovery', icon: IconSearch, description: 'Search for new businesses' },
    { key: 'analysis', label: 'Run Analysis', icon: IconWorld, description: 'Analyse discovered websites' },
    { key: 'signals', label: 'Detect Signals', icon: IconTarget, description: 'Scan for buying signals' },
    { key: 'qualification', label: 'Qualify Leads', icon: IconStar, description: 'Score unqualified leads' },
    { key: 'followups', label: 'Follow-ups', icon: IconClock, description: 'Process overdue follow-ups' },
];

export default function AICommandCentrePage() {
    const dispatch = useDispatch<AppDispatch>();
    const agentStats = useSelector((state: RootState) => state.agents.stats);
    const agents = useSelector((state: RootState) => state.agents.agents);
    const discoveryStats = useSelector((state: RootState) => state.discovery.stats);
    const leadStats = useSelector((state: RootState) => state.leads.stats);
    const [triggering, setTriggering] = useState<string | null>(null);
    const [triggerMsg, setTriggerMsg] = useState('');

    useEffect(() => {
        dispatch(fetchAgents());
        dispatch(fetchAgentStats());
        dispatch(fetchDiscoveryStats());
        dispatch(fetchLeadStats());
    }, [dispatch]);

    const agentList = useMemo(() => (Array.isArray(agents) ? agents : []), [agents]);
    const running = agentList.filter((a) => a.status === 'running');
    const errored = agentList.filter((a) => a.status === 'error');

    const triggerAiBoss = async () => {
        setTriggering('ai-boss');
        try {
            await api.post(API_URLS.agentAiBossTrigger);
            setTriggerMsg('AI Boss orchestration triggered');
        } catch { setTriggerMsg('Failed to trigger AI Boss'); }
        setTriggering(null);
        setTimeout(() => setTriggerMsg(''), 4000);
    };

    const triggerCycle = async (cycle: string) => {
        setTriggering(cycle);
        try {
            await api.post(API_URLS.agentCycleTrigger(cycle));
            setTriggerMsg(`${cycle} cycle triggered`);
        } catch { setTriggerMsg(`Failed to trigger ${cycle}`); }
        setTriggering(null);
        setTimeout(() => setTriggerMsg(''), 4000);
    };

    const refreshAll = () => {
        dispatch(fetchAgents());
        dispatch(fetchAgentStats());
        dispatch(fetchDiscoveryStats());
        dispatch(fetchLeadStats());
    };

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-orange-200 bg-orange-50">
                        <IconBrain size={22} className="text-orange-600" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">AI Command Centre</h1>
                        <p className="text-sm text-gray-500">Central orchestrator — AI Boss monitors and directs all agents.</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <DefaultButton variant="ghost" size="sm" icon={<IconRefresh size={16} />} onClick={refreshAll}>Refresh</DefaultButton>
                    <DefaultButton variant="primary" size="sm" icon={<IconBrain size={16} />} onClick={triggerAiBoss} disabled={triggering === 'ai-boss'}>
                        {triggering === 'ai-boss' ? 'Running...' : 'Run AI Boss'}
                    </DefaultButton>
                </div>
            </div>

            {triggerMsg && (
                <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-700">
                    {triggerMsg}
                </div>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Active Agents" value={agentStats?.active ?? running.length} icon={IconRobot} color="text-green-600" />
                <StatCard label="Tasks Today" value={agentStats?.completed_tasks ?? 0} icon={IconBolt} color="text-blue-600" />
                <StatCard label="Success Rate" value={`${agentStats?.overall_success_rate ?? 0}%`} icon={IconCircleCheck} color="text-orange-600" />
                <StatCard label="Errors" value={errored.length} icon={IconAlertTriangle} color="text-red-600" alert={errored.length > 0} />
            </div>

            {/* Agent Cycle Triggers */}
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Agent Cycles — Manual Trigger</h3>
                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {CYCLES.map((c) => (
                        <button
                            key={c.key}
                            onClick={() => triggerCycle(c.key)}
                            disabled={triggering === c.key}
                            className="flex items-center gap-3 rounded-lg border border-gray-100 p-3 text-left transition hover:border-orange-200 hover:bg-orange-50 disabled:opacity-50"
                        >
                            <c.icon size={18} className="text-orange-500" />
                            <div>
                                <p className="text-sm font-medium text-gray-800">{c.label}</p>
                                <p className="text-[11px] text-gray-400">{c.description}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Agent Fleet Status</h3>
                    <div className="space-y-2">
                        {agentList.map((a) => {
                            const rate = a.total_tasks > 0 ? Math.round((a.successful_tasks / a.total_tasks) * 100) : 0;
                            return (
                                <div key={a.id} className="flex items-center gap-3 rounded-lg border border-gray-50 p-3 hover:bg-gray-50">
                                    <div className="relative">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200">
                                            <IconRobot size={16} className="text-gray-500" />
                                        </div>
                                        <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${STATUS_DOT[a.status] || 'bg-gray-300'}`} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-gray-800">{a.name}</p>
                                        <p className="text-xs text-gray-400">{a.agent_type_name || a.description}</p>
                                    </div>
                                    <div className="hidden items-center gap-4 sm:flex">
                                        <div className="text-right">
                                            <p className="text-xs text-gray-400">Tasks</p>
                                            <p className="text-sm font-bold text-gray-700">{a.total_tasks}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-gray-400">Success</p>
                                            <p className="text-sm font-bold text-green-600">{rate}%</p>
                                        </div>
                                    </div>
                                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                        a.status === 'running' ? 'bg-green-50 text-green-600' :
                                        a.status === 'error' ? 'bg-red-50 text-red-600' :
                                        a.status === 'paused' ? 'bg-yellow-50 text-yellow-600' :
                                        a.status === 'idle' ? 'bg-blue-50 text-blue-600' :
                                        'bg-gray-50 text-gray-400'
                                    }`}>{a.status}</span>
                                </div>
                            );
                        })}
                        {agentList.length === 0 && <p className="text-sm text-gray-400">No agents deployed</p>}
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <h3 className="mb-3 text-sm font-semibold uppercase text-gray-400">AI Boss Summary</h3>
                        <div className="space-y-2">
                            <SummaryRow label="Businesses Discovered" value={discoveryStats?.total ?? 0} />
                            <SummaryRow label="Qualified Leads" value={discoveryStats?.qualified ?? 0} />
                            <SummaryRow label="Leads Generated" value={leadStats?.total ?? 0} />
                            <SummaryRow label="Leads Converted" value={leadStats?.converted ?? 0} />
                            <SummaryRow label="Buying Signals" value={discoveryStats?.total_signals ?? 0} />
                        </div>
                    </div>

                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <h3 className="mb-3 text-sm font-semibold uppercase text-gray-400">Fleet Health</h3>
                        <div className="space-y-2">
                            <FleetRow label="Running" count={running.length} total={agentList.length} icon={IconPlayerPlay} color="text-green-600" />
                            <FleetRow label="Idle" count={agentList.filter((a) => a.status === 'idle').length} total={agentList.length} icon={IconCircleDot} color="text-blue-500" />
                            <FleetRow label="Paused" count={agentList.filter((a) => a.status === 'paused').length} total={agentList.length} icon={IconPlayerPause} color="text-yellow-600" />
                            <FleetRow label="Error" count={errored.length} total={agentList.length} icon={IconAlertTriangle} color="text-red-500" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SummaryRow({ label, value }: { label: string; value: number }) {
    return (
        <div className="flex items-center justify-between py-1">
            <span className="text-xs text-gray-500">{label}</span>
            <span className="text-sm font-bold text-gray-800">{value}</span>
        </div>
    );
}

function FleetRow({ label, count, total, icon: Icon, color }: { label: string; count: number; total: number; icon: any; color: string }) {
    return (
        <div className="flex items-center gap-2 py-1">
            <Icon size={14} className={color} />
            <span className="flex-1 text-xs text-gray-600">{label}</span>
            <span className="text-xs font-bold text-gray-700">{count}</span>
        </div>
    );
}

function StatCard({ label, value, icon: Icon, color = 'text-gray-400', alert }: { label: string; value: string | number; icon: any; color?: string; alert?: boolean }) {
    return (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="mb-2"><Icon size={18} className={alert ? 'text-red-500' : color} /></div>
            <p className={`text-xl font-bold ${alert ? 'text-red-600' : 'text-gray-900'}`}>{value}</p>
            <p className="mt-0.5 text-xs text-gray-500">{label}</p>
        </div>
    );
}
