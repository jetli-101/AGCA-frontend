import { useState } from 'react';
import BreadCrumb from '@/components/BreadCrumb';
import { TextInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton } from '@/components/Buttons';
import { toast } from 'react-toastify';
import {
    IconSettings, IconBuilding, IconMail, IconWorld,
    IconBrandWhatsapp, IconKey,
} from '@tabler/icons-react';

export default function SettingsPage() {
    const [form, setForm] = useState({
        company_name: 'SmoothSurf Technologies Limited',
        tagline: 'From Insight to Impact — We Build Digital Solutions That Work',
        website: 'https://smoothsurf.com',
        email: 'info@smoothsurf.com',
        phone: '+256 700 000 000',
        address: 'Kampala, Uganda',
        timezone: 'Africa/Kampala',
        currency: 'USD',
        whatsapp_number: '',
        smtp_host: '',
        smtp_port: '587',
        smtp_user: '',
    });

    const handleSave = () => {
        toast.success('Settings saved');
    };

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                <p className="mt-1 text-sm text-gray-500">System-wide configuration and preferences.</p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                        <IconBuilding size={18} className="text-blue-600" />
                        <h3 className="text-sm font-semibold uppercase text-gray-400">Company Information</h3>
                    </div>
                    <div className="space-y-3">
                        <TextInput label="Company Name" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} />
                        <TextInput label="Tagline" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
                        <TextInput label="Website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
                        <div className="grid grid-cols-2 gap-3">
                            <TextInput label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                            <TextInput label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                        </div>
                        <TextInput label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                    </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                        <IconWorld size={18} className="text-green-600" />
                        <h3 className="text-sm font-semibold uppercase text-gray-400">Regional</h3>
                    </div>
                    <div className="space-y-3">
                        <TextInput label="Timezone" value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} />
                        <TextInput label="Currency" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} />
                    </div>

                    <div className="mb-4 mt-6 flex items-center gap-2">
                        <IconMail size={18} className="text-orange-600" />
                        <h3 className="text-sm font-semibold uppercase text-gray-400">Email (SMTP)</h3>
                    </div>
                    <div className="space-y-3">
                        <TextInput label="SMTP Host" value={form.smtp_host} onChange={(e) => setForm({ ...form, smtp_host: e.target.value })} placeholder="smtp.gmail.com" />
                        <div className="grid grid-cols-2 gap-3">
                            <TextInput label="Port" value={form.smtp_port} onChange={(e) => setForm({ ...form, smtp_port: e.target.value })} />
                            <TextInput label="Username" value={form.smtp_user} onChange={(e) => setForm({ ...form, smtp_user: e.target.value })} />
                        </div>
                    </div>

                    <div className="mb-4 mt-6 flex items-center gap-2">
                        <IconBrandWhatsapp size={18} className="text-green-600" />
                        <h3 className="text-sm font-semibold uppercase text-gray-400">WhatsApp</h3>
                    </div>
                    <TextInput label="WhatsApp Number" value={form.whatsapp_number} onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })} placeholder="+256..." />
                </div>
            </div>

            <div className="flex justify-end">
                <DefaultButton variant="primary" onClick={handleSave}>Save Settings</DefaultButton>
            </div>
        </div>
    );
}
