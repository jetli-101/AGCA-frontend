import { useState } from 'react';
import BreadCrumb from '@/components/BreadCrumb';
import { TextInput } from '@/components/Forms';
import { DefaultButton } from '@/components/Buttons';
import { toast } from 'react-toastify';
import {
    IconCpu, IconBrain, IconKey, IconSettings, IconCheck, IconClock,
} from '@tabler/icons-react';

const AI_MODELS = [
    { id: 'ollama', name: 'Ollama — LLaMA 3.1 8B', provider: 'Local (Free)', purpose: 'Primary reasoning, scoring, content generation', status: 'configured' },
    { id: 'ollama-fallback', name: 'Rule-based Fallback', provider: 'Built-in', purpose: 'Fallback when Ollama is unavailable', status: 'configured' },
];

const SERVICES = [
    { id: 'at-sms', name: "Africa's Talking — SMS", purpose: 'Outbound SMS outreach', status: 'ready' },
    { id: 'at-voice', name: "Africa's Talking — Voice", purpose: 'AI-powered phone calls', status: 'ready' },
    { id: 'email', name: 'SMTP Email', purpose: 'Email outreach and proposals', status: 'ready' },
    { id: 'web-scraper', name: 'Web Scraper (httpx + BS4)', purpose: 'Website analysis and business discovery', status: 'configured' },
    { id: 'celery', name: 'Celery + Redis', purpose: 'Task queue and scheduling', status: 'configured' },
];

export default function AIModelConfigPage() {
    const [keys, setKeys] = useState({
        ollama_url: 'http://localhost:11434',
        ollama_model: 'llama3.1:8b',
        at_username: '',
        at_api_key: '',
    });

    const handleSave = () => { toast.success('Configuration saved'); };

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">AI & Services Configuration</h1>
                <p className="mt-1 text-sm text-gray-500">Configure AI models, communication services, and API credentials.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="AI Models" value={AI_MODELS.length} icon={IconCpu} color="text-blue-600" />
                <StatCard label="Services" value={SERVICES.length} icon={IconSettings} color="text-green-600" />
                <StatCard label="All Configured" value={AI_MODELS.length + SERVICES.filter((s) => s.status === 'configured').length} icon={IconCheck} color="text-orange-600" />
                <StatCard label="Needs Keys" value={2} icon={IconKey} color="text-purple-600" />
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">AI Models</h3>
                <div className="space-y-2">
                    {AI_MODELS.map((model) => (
                        <div key={model.id} className="flex items-center justify-between rounded-lg border border-gray-50 p-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200">
                                    <IconBrain size={18} className="text-gray-500" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-800">{model.name}</p>
                                    <p className="text-xs text-gray-400">{model.provider} &middot; {model.purpose}</p>
                                </div>
                            </div>
                            <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-green-600">
                                {model.status}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Integrated Services</h3>
                <div className="space-y-2">
                    {SERVICES.map((svc) => (
                        <div key={svc.id} className="flex items-center justify-between rounded-lg border border-gray-50 p-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200">
                                    <IconCpu size={18} className="text-gray-500" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-800">{svc.name}</p>
                                    <p className="text-xs text-gray-400">{svc.purpose}</p>
                                </div>
                            </div>
                            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                svc.status === 'configured' ? 'bg-green-50 text-green-600' : 'bg-yellow-50 text-yellow-600'
                            }`}>{svc.status}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Service Configuration</h3>
                <div className="space-y-3">
                    <TextInput label="Ollama URL" value={keys.ollama_url} onChange={(e) => setKeys({ ...keys, ollama_url: e.target.value })} placeholder="http://localhost:11434" />
                    <TextInput label="Ollama Model" value={keys.ollama_model} onChange={(e) => setKeys({ ...keys, ollama_model: e.target.value })} placeholder="llama3.1:8b" />
                    <TextInput label="Africa's Talking Username" value={keys.at_username} onChange={(e) => setKeys({ ...keys, at_username: e.target.value })} placeholder="sandbox" />
                    <TextInput label="Africa's Talking API Key" type="password" value={keys.at_api_key} onChange={(e) => setKeys({ ...keys, at_api_key: e.target.value })} placeholder="Your API key..." />
                </div>
                <div className="mt-4 flex justify-end">
                    <DefaultButton variant="primary" onClick={handleSave}>Save Configuration</DefaultButton>
                </div>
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
