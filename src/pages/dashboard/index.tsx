import { useEffect, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { setPageTitle } from '@/redux/slices/themeConfigSlice';
import { fetchLeadStats } from '@/redux/slices/leadsSlice';
import { fetchAgents, fetchAgentStats } from '@/redux/slices/agentsSlice';
import { fetchDiscoveryStats } from '@/redux/slices/discoverySlice';
import { fetchDealStats } from '@/redux/slices/pipelineSlice';
import { fetchClientStats } from '@/redux/slices/clientSlice';
import {
    IconUsers, IconFlame, IconTrendingUp, IconSend,
    IconWorld, IconRobot, IconTarget, IconChartBar,
    IconArrowUpRight, IconArrowDownRight, IconPlayerPlay,
    IconSearch, IconMapPin, IconBuilding, IconActivity,
    IconEye, IconStarFilled, IconBolt, IconClock,
    IconCircleDot, IconBrain, IconRefresh,
} from '@tabler/icons-react';

const POLL_INTERVAL = 30000;

export default function Dashboard() {
    const dispatch = useDispatch<AppDispatch>();
    const leadStats = useSelector((s: RootState) => s.leads.stats);
    const agentStats = useSelector((s: RootState) => s.agents.stats);
    const agents = useSelector((s: RootState) => s.agents.agents);
    const discoveryStats = useSelector((s: RootState) => s.discovery.stats);
    const dealStats = useSelector((s: RootState) => s.pipeline.stats);
    const clientStats = useSelector((s: RootState) => s.clients.stats);

    const loadAll = useCallback(() => {
        dispatch(fetchLeadStats());
        dispatch(fetchAgentStats());
        dispatch(fetchAgents());
        dispatch(fetchDiscoveryStats());
        dispatch(fetchDealStats());
        dispatch(fetchClientStats());
    }, [dispatch]);

    useEffect(() => {
        dispatch(setPageTitle('Dashboard'));
        loadAll();
        const timer = setInterval(loadAll, POLL_INTERVAL);
        return () => clearInterval(timer);
    }, [dispatch, loadAll]);

    const agentList = useMemo(() => (Array.isArray(agents) ? agents : []), [agents]);
    const runningAgents = agentList.filter((a) => a.status === 'running');
    const idleAgents = agentList.filter((a) => a.status === 'idle');
    const erroredAgents = agentList.filter((a) => a.status === 'error');

    const topCountries = useMemo(() => (leadStats?.by_country || []).slice(0, 5), [leadStats]);
    const topIndustries = useMemo(() => (leadStats?.by_industry || []).slice(0, 6), [leadStats]);
    const pipelineStages = useMemo(() => (dealStats?.by_stage || []), [dealStats]);

    return (
        <div className="space-y-5 p-4">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Welcome back, Admin</h1>
                    <p className="mt-0.5 text-sm text-gray-500">
                        {leadStats?.this_month ?? 0} leads this month · {agentStats?.completed_tasks ?? 0} tasks completed · Auto-refreshing every 30s
                    </p>
                </div>
                <div className="flex gap-2">
                    <button onClick={loadAll} className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50">
                        <IconRefresh size={15} /> Refresh
                    </button>
                    <button className="flex items-center gap-1.5 rounded-lg bg-orange-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-orange-500">
                        <IconPlayerPlay size={15} /> Launch Agents
                    </button>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Total Leads" value={leadStats?.total ?? 0} change={`${leadStats?.this_month ?? 0} this month`} trend="up" icon={IconUsers} iconColor="text-blue-600" />
                <StatCard title="Qualified Leads" value={leadStats?.qualified ?? 0} change={`${leadStats?.conversion_rate ?? 0}% conversion`} trend="up" icon={IconFlame} iconColor="text-red-500" />
                <StatCard title="Active Agents" value={`${runningAgents.length}/${agentList.length}`} change={erroredAgents.length > 0 ? `${erroredAgents.length} errors` : 'All healthy'} trend={erroredAgents.length > 0 ? 'down' : 'up'} icon={IconRobot} iconColor="text-purple-600" />
                <StatCard title="Pipeline Value" value={`$${((dealStats?.total_value ?? 0) / 1000).toFixed(0)}K`} change={`${dealStats?.open_count ?? 0} open deals`} trend="up" icon={IconChartBar} iconColor="text-orange-600" />
            </div>

            {/* Middle Row: Pipeline + AI Agents */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {/* Pipeline Funnel */}
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-sm font-semibold text-gray-900">Acquisition Pipeline</h2>
                            <p className="text-xs text-gray-400">Lead progression funnel</p>
                        </div>
                    </div>
                    <div className="space-y-3">
                        {pipelineStages.length > 0 ? pipelineStages.map((stage) => {
                            const maxCount = Math.max(...pipelineStages.map((s) => s.count), 1);
                            const pct = Math.round((stage.count / maxCount) * 100);
                            return (
                                <div key={stage.stage}>
                                    <div className="mb-1 flex items-center justify-between">
                                        <span className="text-sm font-medium text-gray-700">{stage.stage}</span>
                                        <span className="text-sm font-bold" style={{ color: stage.color || '#ea580c' }}>{stage.count}</span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: stage.color || '#ea580c' }} />
                                    </div>
                                </div>
                            );
                        }) : (
                            <div className="space-y-3">
                                {[
                                    { label: 'New', count: leadStats?.new ?? 0, color: '#3b82f6' },
                                    { label: 'Qualified', count: leadStats?.qualified ?? 0, color: '#8b5cf6' },
                                    { label: 'Converted', count: leadStats?.converted ?? 0, color: '#10b981' },
                                    { label: 'Lost', count: leadStats?.lost ?? 0, color: '#ef4444' },
                                ].map((s) => {
                                    const maxC = Math.max(leadStats?.total ?? 1, 1);
                                    return (
                                        <div key={s.label}>
                                            <div className="mb-1 flex items-center justify-between">
                                                <span className="text-sm font-medium text-gray-700">{s.label}</span>
                                                <span className="text-sm font-bold" style={{ color: s.color }}>{s.count}</span>
                                            </div>
                                            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                                                <div className="h-full rounded-full" style={{ width: `${Math.round((s.count / maxC) * 100)}%`, backgroundColor: s.color }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* AI Agent Fleet */}
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-sm font-semibold text-gray-900">AI Agent Fleet</h2>
                            <p className="text-xs text-gray-400">
                                {runningAgents.length} running · {idleAgents.length} idle · {erroredAgents.length} errors
                            </p>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className={`h-2 w-2 rounded-full ${erroredAgents.length > 0 ? 'bg-red-500' : 'bg-green-500'}`} />
                            <span className="text-xs text-gray-400">{erroredAgents.length > 0 ? 'Issues' : 'Healthy'}</span>
                        </div>
                    </div>
                    <div className="space-y-2">
                        {agentList.slice(0, 6).map((agent) => {
                            const rate = agent.total_tasks > 0 ? Math.round((agent.successful_tasks / agent.total_tasks) * 100) : 0;
                            return (
                                <div key={agent.id} className="flex items-center justify-between rounded-lg border border-gray-50 p-3 transition hover:bg-gray-50">
                                    <div className="flex items-center gap-3">
                                        <div className="relative">
                                            <IconRobot size={18} className="text-gray-500" />
                                            <span className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-white ${
                                                agent.status === 'running' ? 'bg-green-500' :
                                                agent.status === 'idle' ? 'bg-blue-400' :
                                                agent.status === 'error' ? 'bg-red-500' : 'bg-gray-300'
                                            }`} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-gray-800">{agent.name}</p>
                                            <p className="text-[10px] text-gray-400">{agent.total_tasks} tasks · {rate}% success</p>
                                        </div>
                                    </div>
                                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                        agent.status === 'running' ? 'bg-green-50 text-green-600' :
                                        agent.status === 'error' ? 'bg-red-50 text-red-600' :
                                        agent.status === 'idle' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-400'
                                    }`}>{agent.status}</span>
                                </div>
                            );
                        })}
                        {agentList.length === 0 && <p className="py-4 text-center text-sm text-gray-400">No agents deployed</p>}
                        {agentList.length > 6 && <p className="text-center text-xs text-orange-500">+{agentList.length - 6} more agents</p>}
                    </div>
                </div>
            </div>

