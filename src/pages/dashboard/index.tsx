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

            {/* Bottom Row: Discovery + Top Markets */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[2fr_1fr]">
                {/* Discovery & Intelligence */}
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-sm font-semibold text-gray-900">Discovery & Intelligence</h2>
                            <p className="text-xs text-gray-400">Businesses discovered by AI agents</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <MiniStat label="Discovered" value={discoveryStats?.total ?? 0} icon={IconSearch} color="text-blue-600" />
                        <MiniStat label="Qualified" value={discoveryStats?.qualified ?? 0} icon={IconTarget} color="text-green-600" />
                        <MiniStat label="Buying Signals" value={discoveryStats?.total_signals ?? 0} icon={IconBolt} color="text-orange-600" />
                        <MiniStat label="High Confidence" value={discoveryStats?.high_confidence_signals ?? 0} icon={IconStarFilled} color="text-purple-600" />
                    </div>
                    {(discoveryStats?.by_industry || []).length > 0 && (
                        <div className="mt-4 border-t border-gray-50 pt-4">
                            <h3 className="mb-2 text-xs font-semibold uppercase text-gray-400">Top Industries</h3>
                            <div className="space-y-2">
                                {(discoveryStats?.by_industry || []).slice(0, 5).map((ind) => {
                                    const maxC = Math.max(...(discoveryStats?.by_industry || []).map((i) => i.count), 1);
                                    return (
                                        <div key={ind.industry} className="flex items-center gap-3">
                                            <span className="w-28 truncate text-xs text-gray-600">{ind.industry}</span>
                                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                                                <div className="h-full rounded-full bg-orange-400" style={{ width: `${Math.round((ind.count / maxC) * 100)}%` }} />
                                            </div>
                                            <span className="text-xs font-bold text-gray-700">{ind.count}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Top Markets */}
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-4">
                        <h2 className="text-sm font-semibold text-gray-900">Top Markets</h2>
                        <p className="text-xs text-gray-400">Leads by country</p>
                    </div>
                    <div className="space-y-3">
                        {topCountries.length > 0 ? topCountries.map((c) => {
                            const maxC = Math.max(...topCountries.map((x) => x.count), 1);
                            return (
                                <div key={c.country}>
                                    <div className="mb-1 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <IconMapPin size={12} className="text-gray-400" />
                                            <span className="text-xs font-medium text-gray-700">{c.country}</span>
                                        </div>
                                        <span className="text-xs font-bold text-gray-900">{c.count}</span>
                                    </div>
                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                                        <div className="h-full rounded-full bg-gradient-to-r from-orange-300 to-orange-600" style={{ width: `${Math.round((c.count / maxC) * 100)}%` }} />
                                    </div>
                                </div>
                            );
                        }) : (
                            <p className="py-4 text-center text-xs text-gray-400">No lead data yet — agents are working on it</p>
                        )}
                    </div>

                    {/* Quick Stats */}
                    <div className="mt-5 border-t border-gray-50 pt-4">
                        <h3 className="mb-3 text-xs font-semibold uppercase text-gray-400">System Overview</h3>
                        <div className="space-y-2">
                            <QuickRow label="Avg Lead Score" value={`${leadStats?.avg_score?.toFixed(0) ?? 0}`} />
                            <QuickRow label="Unassigned Leads" value={`${leadStats?.unassigned ?? 0}`} />
                            <QuickRow label="Overdue Follow-ups" value={`${leadStats?.overdue_follow_ups ?? 0}`} />
                            <QuickRow label="Deal Win Rate" value={`${dealStats?.win_rate ?? 0}%`} />
                            <QuickRow label="Deals Won" value={`${dealStats?.won ?? 0}`} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Industry Breakdown + Agent Performance */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {/* Industry Breakdown */}
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-4">
                        <h2 className="text-sm font-semibold text-gray-900">Industry Breakdown</h2>
                        <p className="text-xs text-gray-400">Lead distribution by sector</p>
                    </div>
                    {topIndustries.length > 0 ? (
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="pb-2 text-left text-[11px] font-semibold uppercase text-gray-400">Industry</th>
                                    <th className="pb-2 text-right text-[11px] font-semibold uppercase text-gray-400">Leads</th>
                                    <th className="pb-2 text-right text-[11px] font-semibold uppercase text-gray-400">Share</th>
                                </tr>
                            </thead>
                            <tbody>
                                {topIndustries.map((ind) => {
                                    const pct = leadStats?.total ? Math.round((ind.count / leadStats.total) * 100) : 0;
                                    return (
                                        <tr key={ind.industry} className="border-b border-gray-50">
                                            <td className="py-2.5 text-sm font-medium text-gray-700">{ind.industry || 'Other'}</td>
                                            <td className="py-2.5 text-right text-sm font-bold text-gray-900">{ind.count}</td>
                                            <td className="py-2.5">
                                                <div className="flex items-center justify-end gap-2">
                                                    <div className="h-1 w-16 overflow-hidden rounded-full bg-gray-100">
                                                        <div className="h-full rounded-full bg-orange-400" style={{ width: `${pct}%` }} />
                                                    </div>
                                                    <span className="text-[11px] text-gray-400">{pct}%</span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    ) : (
                        <p className="py-6 text-center text-sm text-gray-400">No industry data yet</p>
                    )}
                </div>

                {/* Agent Task Performance */}
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-4">
                        <h2 className="text-sm font-semibold text-gray-900">Task Performance</h2>
                        <p className="text-xs text-gray-400">AI agent execution metrics</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <MiniStat label="Total Tasks" value={agentStats?.total_tasks ?? 0} icon={IconActivity} color="text-blue-600" />
                        <MiniStat label="Completed" value={agentStats?.completed_tasks ?? 0} icon={IconTarget} color="text-green-600" />
                        <MiniStat label="Failed" value={agentStats?.failed_tasks ?? 0} icon={IconFlame} color="text-red-500" />
                        <MiniStat label="Success Rate" value={`${agentStats?.overall_success_rate ?? 0}%`} icon={IconTrendingUp} color="text-orange-600" />
                    </div>
                    <div className="mt-4 border-t border-gray-50 pt-4">
                        <h3 className="mb-2 text-xs font-semibold uppercase text-gray-400">Agent Types</h3>
                        <div className="space-y-2">
                            {(agentStats?.by_type || []).slice(0, 5).map((t: any) => (
                                <div key={t.type} className="flex items-center justify-between py-1">
                                    <span className="text-xs text-gray-600">{t.type}</span>
                                    <span className="text-xs font-bold text-gray-700">{t.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, change, trend, icon: Icon, iconColor }: {
    title: string; value: string | number; change: string; trend: string; icon: any; iconColor: string;
}) {
    return (
        <div className="cursor-pointer rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="mb-3 flex items-center justify-between">
                <Icon size={22} className={iconColor} />
                <div className={`flex items-center gap-1 text-xs font-semibold ${trend === 'up' ? 'text-green-600' : 'text-red-500'}`}>
                    {trend === 'up' ? <IconArrowUpRight size={14} /> : <IconArrowDownRight size={14} />}
                    {change}
                </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{typeof value === 'number' ? value.toLocaleString() : value}</p>
            <p className="mt-0.5 text-sm text-gray-500">{title}</p>
        </div>
    );
}

function MiniStat({ label, value, icon: Icon, color }: { label: string; value: string | number; icon: any; color: string }) {
    return (
        <div className="rounded-lg border border-gray-50 p-3">
            <Icon size={16} className={color} />
            <p className="mt-1.5 text-lg font-bold text-gray-900">{typeof value === 'number' ? value.toLocaleString() : value}</p>
            <p className="text-[11px] text-gray-400">{label}</p>
        </div>
    );
}

function QuickRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-center justify-between py-0.5">
            <span className="text-xs text-gray-500">{label}</span>
            <span className="text-xs font-bold text-gray-700">{value}</span>
        </div>
    );
}
