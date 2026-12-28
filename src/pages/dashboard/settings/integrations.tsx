import BreadCrumb from '@/components/BreadCrumb';
import { DefaultButton } from '@/components/Buttons';
import {
    IconPlugConnected, IconBrandSlack, IconBrandLinkedin,
    IconMail, IconBrandWhatsapp, IconBrandGoogle,
    IconWebhook, IconApi,
} from '@tabler/icons-react';

const INTEGRATIONS = [
    { id: 'slack', name: 'Slack', desc: 'Team notifications and agent alerts', icon: IconBrandSlack, status: 'available', color: 'text-purple-600' },
    { id: 'linkedin', name: 'LinkedIn', desc: 'Lead discovery and outreach automation', icon: IconBrandLinkedin, status: 'available', color: 'text-blue-600' },
    { id: 'email', name: 'Email (SMTP)', desc: 'Outbound email campaigns and follow-ups', icon: IconMail, status: 'connected', color: 'text-orange-600' },
    { id: 'whatsapp', name: 'WhatsApp Business', desc: 'Automated messaging and client communication', icon: IconBrandWhatsapp, status: 'available', color: 'text-green-600' },
    { id: 'google', name: 'Google Workspace', desc: 'Calendar, contacts, and document access', icon: IconBrandGoogle, status: 'available', color: 'text-red-500' },
    { id: 'webhook', name: 'Webhooks', desc: 'Custom integrations via webhooks', icon: IconWebhook, status: 'available', color: 'text-gray-600' },
    { id: 'api', name: 'REST API', desc: 'Public API for external systems', icon: IconApi, status: 'active', color: 'text-blue-500' },
];

export default function IntegrationsPage() {
    const connected = INTEGRATIONS.filter((i) => i.status === 'connected' || i.status === 'active').length;

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Integrations</h1>
                <p className="mt-1 text-sm text-gray-500">Connect third-party services to enhance agent capabilities.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total" value={INTEGRATIONS.length} icon={IconPlugConnected} color="text-blue-600" />
                <StatCard label="Connected" value={connected} icon={IconPlugConnected} color="text-green-600" />
                <StatCard label="Available" value={INTEGRATIONS.length - connected} icon={IconPlugConnected} color="text-gray-400" />
                <StatCard label="API Active" value={INTEGRATIONS.filter((i) => i.status === 'active').length} icon={IconApi} color="text-orange-600" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {INTEGRATIONS.map((int) => (
                    <div key={int.id} className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                                <int.icon size={24} className={int.color} />
                                <div>
                                    <h3 className="text-sm font-bold text-gray-800">{int.name}</h3>
                                    <p className="text-xs text-gray-400">{int.desc}</p>
                                </div>
                            </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                int.status === 'connected' || int.status === 'active'
                                    ? 'bg-green-50 text-green-600'
                                    : 'bg-gray-50 text-gray-400'
                            }`}>
                                {int.status}
                            </span>
                            <DefaultButton
                                variant={int.status === 'connected' || int.status === 'active' ? 'outline' : 'primary'}
                                size="sm"
                            >
                                {int.status === 'connected' || int.status === 'active' ? 'Configure' : 'Connect'}
                            </DefaultButton>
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
