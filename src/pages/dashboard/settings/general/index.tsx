import { useState } from 'react';
import BreadCrumb from '@/components/BreadCrumb';
import { TextInput } from '@/components/Forms';
import { DefaultButton } from '@/components/Buttons';
import { toast } from 'react-toastify';
import { IconSettings, IconPalette, IconBell, IconShieldLock } from '@tabler/icons-react';

export default function GeneralSettingsPage() {
    const [form, setForm] = useState({
        language: 'English',
        date_format: 'DD/MM/YYYY',
        time_format: '24h',
        items_per_page: '25',
        enable_notifications: true,
        enable_email_alerts: true,
        enable_sound: false,
        session_timeout: '60',
    });

    const handleSave = () => { toast.success('Settings saved'); };

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">General Settings</h1>
                <p className="mt-1 text-sm text-gray-500">Configure display, notification, and security preferences.</p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                        <IconPalette size={18} className="text-blue-600" />
                        <h3 className="text-sm font-semibold uppercase text-gray-400">Display</h3>
                    </div>
                    <div className="space-y-3">
                        <TextInput label="Language" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} />
                        <TextInput label="Date Format" value={form.date_format} onChange={(e) => setForm({ ...form, date_format: e.target.value })} />
                        <TextInput label="Time Format" value={form.time_format} onChange={(e) => setForm({ ...form, time_format: e.target.value })} />
                        <TextInput label="Items Per Page" value={form.items_per_page} onChange={(e) => setForm({ ...form, items_per_page: e.target.value })} />
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-center gap-2">
                            <IconBell size={18} className="text-orange-600" />
                            <h3 className="text-sm font-semibold uppercase text-gray-400">Notifications</h3>
                        </div>
                        <div className="space-y-3">
                            <ToggleRow label="Push Notifications" checked={form.enable_notifications} onChange={() => setForm({ ...form, enable_notifications: !form.enable_notifications })} />
                            <ToggleRow label="Email Alerts" checked={form.enable_email_alerts} onChange={() => setForm({ ...form, enable_email_alerts: !form.enable_email_alerts })} />
                            <ToggleRow label="Sound Effects" checked={form.enable_sound} onChange={() => setForm({ ...form, enable_sound: !form.enable_sound })} />
                        </div>
                    </div>

                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-center gap-2">
                            <IconShieldLock size={18} className="text-green-600" />
                            <h3 className="text-sm font-semibold uppercase text-gray-400">Security</h3>
                        </div>
                        <TextInput label="Session Timeout (minutes)" value={form.session_timeout} onChange={(e) => setForm({ ...form, session_timeout: e.target.value })} />
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <DefaultButton variant="primary" onClick={handleSave}>Save Settings</DefaultButton>
            </div>
        </div>
    );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
    return (
        <div className="flex items-center justify-between py-1">
            <span className="text-sm text-gray-700">{label}</span>
            <button
                onClick={onChange}
                className={`relative h-5 w-9 rounded-full transition-colors ${checked ? 'bg-orange-500' : 'bg-gray-300'}`}
            >
                <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${checked ? 'left-4' : 'left-0.5'}`} />
            </button>
        </div>
    );
}
