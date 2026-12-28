import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAgents } from '@/redux/slices/agentsSlice';
import BreadCrumb from '@/components/BreadCrumb';
import { IconGitBranch, IconRobot, IconArrowRight, IconCircleCheck } from '@tabler/icons-react';

const WORKFLOWS = [
    { name: 'Lead Discovery Pipeline', agents: ['Discovery Scout', 'Web Analyst', 'Signal Detector'], status: 'active' },
    { name: 'Outreach Automation', agents: ['Email Crafter', 'Follow-up Manager', 'Proposal Writer'], status: 'active' },
    { name: 'Client Onboarding', agents: ['Proposal Writer', 'Follow-up Manager'], status: 'paused' },
    { name: 'Market Intelligence', agents: ['Discovery Scout', 'Signal Detector', 'Web Analyst'], status: 'active' },
    { name: 'Competitive Analysis', agents: ['Web Analyst', 'Discovery Scout'], status: 'draft' },
];

export default function WorkflowsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { agents } = useSelector((state: RootState) => state.agents);

    useEffect(() => { dispatch(fetchAgents()); }, [dispatch]);

    const agentList = useMemo(() => (Array.isArray(agents) ? agents : []), [agents]);

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Workflows</h1>
                <p className="mt-1 text-sm text-gray-500">Automated multi-agent workflows and execution pipelines.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total Workflows" value={WORKFLOWS.length} icon={IconGitBranch} color="text-blue-600" />
                <StatCard label="Active" value={WORKFLOWS.filter((w) => w.status === 'active').length} icon={IconCircleCheck} color="text-green-600" />
                <StatCard label="Agents Used" value={agentList.length} icon={IconRobot} color="text-orange-600" />
                <StatCard label="Paused" value={WORKFLOWS.filter((w) => w.status === 'paused').length} icon={IconGitBranch} color="text-yellow-600" />
            </div>

            <div className="space-y-3">
                {WORKFLOWS.map((wf) => (
                    <div key={wf.name} className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <IconGitBranch size={20} className="text-blue-500" />
                                <div>
                                    <h3 className="text-sm font-bold text-gray-800">{wf.name}</h3>
                                    <p className="text-xs text-gray-400">{wf.agents.length} agents in pipeline</p>
                                </div>
                            </div>
                            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                wf.status === 'active' ? 'bg-green-50 text-green-600' :
                                wf.status === 'paused' ? 'bg-yellow-50 text-yellow-600' :
                                'bg-gray-50 text-gray-400'
                            }`}>{wf.status}</span>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                            {wf.agents.map((agent, idx) => (
                                <div key={agent} className="flex items-center gap-2">
                                    <span className="rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-700">{agent}</span>
                                    {idx < wf.agents.length - 1 && <IconArrowRight size={12} className="text-gray-300" />}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function StatCard({ label, value, icon: Icon, color = 'text-gray-400' }: { label: string; value: string | number; icon: any; color?: string }) {
    return (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="mb-2"><Icon size={18} className={color} /></div>
            <p className="text-xl font-bold text-gray-900">{value}</p>
            <p className="mt-0.5 text-xs text-gray-500">{label}</p>
        </div>
    );
}
