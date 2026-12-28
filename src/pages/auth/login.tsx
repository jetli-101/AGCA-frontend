import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { login, clearError } from '@/redux/slices/authSlice';
import { resetRbac } from '@/redux/slices/rbacSlice';
import { AppDispatch, RootState } from '@/redux/store';
import { TextInput } from '@/components/Forms';
import { DefaultButton } from '@/components/Buttons';
import {
    IconLock, IconEye, IconEyeOff, IconLoader2,
    IconBrain, IconWorld, IconRobot, IconChartBar, IconShieldCheck, IconBolt,
    IconAlertCircle, IconX,
} from '@tabler/icons-react';

const highlights = [
    { icon: IconBrain, label: '12 AI Agents' },
    { icon: IconWorld, label: '50+ Countries' },
    { icon: IconRobot, label: '24/7 Autonomous' },
    { icon: IconChartBar, label: 'Live Analytics' },
    { icon: IconShieldCheck, label: 'Enterprise RBAC' },
    { icon: IconBolt, label: 'Instant Deploy' },
];

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    const { loading, error } = useSelector((state: RootState) => state.auth);

    useEffect(() => {
        if (error) setErrorMessage(error);
    }, [error]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage('');
        dispatch(clearError());
        dispatch(resetRbac());

        try {
            await dispatch(login({ email, password })).unwrap();
            toast.success('Login successful');
            router.push('/dashboard');
        } catch (err: any) {
            const message = typeof err === 'string' ? err : 'Invalid email or password';
            setErrorMessage(message);
            toast.error(message);
        }
    };

    const clearErr = () => { if (errorMessage) setErrorMessage(''); };

    return (
        <div className="flex min-h-screen w-full bg-slate-950">
            {/* ===== LEFT PANEL — Brand & Hero ===== */}
            <div className="relative hidden lg:flex lg:w-[55%] xl:w-[58%] flex-col justify-between overflow-hidden">
                {/* Gradient background */}
                <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />

                {/* Grid pattern overlay */}
                <div className="absolute inset-0 opacity-[0.04]" style={{
                    backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
                    backgroundSize: '60px 60px',
                }} />

                {/* Animated gradient orbs */}
                <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full opacity-20" style={{
                    background: 'radial-gradient(circle, rgba(234,88,12,0.4) 0%, transparent 70%)',
                    animation: 'orbFloat 15s ease-in-out infinite',
                }} />
                <div className="absolute bottom-[-15%] left-[-5%] w-[500px] h-[500px] rounded-full opacity-15" style={{
                    background: 'radial-gradient(circle, rgba(34,197,94,0.4) 0%, transparent 70%)',
                    animation: 'orbFloat 20s ease-in-out infinite reverse',
                }} />
                <div className="absolute top-[40%] left-[30%] w-[300px] h-[300px] rounded-full opacity-10" style={{
                    background: 'radial-gradient(circle, rgba(234,88,12,0.3) 0%, transparent 70%)',
                    animation: 'orbFloat 12s ease-in-out infinite 3s',
                }} />

                {/* Top — Logo */}
                <div className="relative z-10 flex items-center gap-3 px-10 pt-10">
                    <img
                        src="/assets/images/smoothsurf-logo.png"
                        alt="SmoothSurf"
                        className="w-11 h-11 object-contain"
                    />
                    <div>
                        <h1 className="text-lg font-semibold text-white m-0 tracking-tight">SmoothSurf</h1>
                        <p className="text-[11px] text-slate-400 m-0 tracking-wide uppercase">Technologies Limited</p>
                    </div>
                </div>

                {/* Center — Hero content */}
                <div className="relative z-10 px-10 xl:px-16">
                    <div className="max-w-[520px]">
                        <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/10 px-4 py-1.5 mb-8">
                            <div className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
                            <span className="text-xs font-medium text-orange-300 tracking-wide">AI-POWERED PLATFORM</span>
                        </div>

                        <h2 className="text-4xl xl:text-5xl font-bold text-white leading-[1.15] mb-6 tracking-tight">
                            Autonomous Global
                            <br />
                            <span className="bg-gradient-to-r from-orange-400 to-orange-500 bg-clip-text text-transparent">
                                Client Acquisition
                            </span>
                        </h2>

                        <p className="text-base xl:text-lg text-slate-400 leading-relaxed mb-12 max-w-[440px]">
                            12 specialized AI agents discover, qualify, and engage prospects across the globe — operating around the clock, autonomously.
                        </p>

                        {/* Highlight chips */}
                        <div className="flex flex-wrap gap-3">
                            {highlights.map((h) => (
                                <div
                                    key={h.label}
                                    className="flex items-center gap-2 rounded-lg border border-slate-700/50 bg-slate-800/50 px-3.5 py-2 backdrop-blur-sm"
                                >
                                    <h.icon size={16} className="text-orange-400" />
                                    <span className="text-[13px] text-slate-300 font-medium">{h.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom — Footer */}
                <div className="relative z-10 px-10 pb-8">
                    <p className="text-xs text-slate-600 m-0">
                        &copy; {new Date().getFullYear()} SmoothSurf Technologies Limited. All rights reserved.
                    </p>
                </div>
            </div>

            {/* ===== RIGHT PANEL — Login Form ===== */}
            <div className="flex w-full lg:w-[45%] xl:w-[42%] flex-col bg-white">
                {/* Mobile header */}
                <div className="flex lg:hidden items-center gap-3 px-6 pt-6 pb-4 border-b border-gray-100">
                    <img src="/assets/images/smoothsurf-logo.png" alt="SmoothSurf" className="w-9 h-9 object-contain" />
                    <div>
                        <h1 className="text-sm font-semibold text-gray-800 m-0">SmoothSurf Technologies</h1>
                        <p className="text-[10px] text-gray-400 m-0 uppercase tracking-wide">Limited</p>
                    </div>
                </div>

