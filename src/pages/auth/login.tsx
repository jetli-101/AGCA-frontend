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

