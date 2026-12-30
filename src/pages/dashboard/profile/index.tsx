import { useEffect, useState } from 'react';
import BreadCrumb from '@/components/BreadCrumb';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

interface Profile {
    email: string;
    username: string;
    full_name: string;
    phone: string;
    is_active: boolean;
    roles: { id: string; name: string }[];
    date_joined: string;
    last_login: string | null;
}

const formatDate = (value: string | null) => (value ? new Date(value).toLocaleString() : '—');

export default function ProfilePage() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        api.get(API_URLS.me)
            .then((res) => setProfile(res.data))
            .catch(() => setError(true));
    }, []);

    const rows: [string, string][] = profile
        ? [
              ['Name', profile.full_name || '—'],
              ['Email', profile.email],
              ['Username', profile.username],
              ['Phone', profile.phone || '—'],
              ['Roles', profile.roles.map((r) => r.name).join(', ') || '—'],
              ['Status', profile.is_active ? 'Active' : 'Inactive'],
              ['Joined', formatDate(profile.date_joined)],
              ['Last login', formatDate(profile.last_login)],
          ]
        : [];

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
                <p className="mt-1 text-sm text-gray-500">Your account details.</p>
            </div>

            <div className="max-w-2xl rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                {error && <p className="text-sm text-red-600">Could not load your profile.</p>}
                {!error && !profile && <p className="text-sm text-gray-500">Loading…</p>}
                <dl className="divide-y divide-gray-100">
                    {rows.map(([label, value]) => (
                        <div key={label} className="grid grid-cols-3 gap-3 py-3 text-sm">
                            <dt className="text-gray-400">{label}</dt>
                            <dd className="col-span-2 text-gray-900">{value}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </div>
    );
}
