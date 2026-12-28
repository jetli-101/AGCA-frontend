import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAgents, fetchAgentStats } from '@/redux/slices/agentsSlice';
import { fetchDiscoveryStats } from '@/redux/slices/discoverySlice';
import { fetchLeadStats } from '@/redux/slices/leadsSlice';
import BreadCrumb from '@/components/BreadCrumb';
import DefaultButton from '@/components/Buttons/DefaultButton';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';
import {
    IconBrain, IconRobot, IconBolt, IconActivity,
    IconCircleCheck, IconAlertTriangle, IconPlayerPlay,
    IconPlayerPause, IconCircleDot, IconRefresh,
    IconSearch, IconWorld, IconTarget, IconMail,
    IconMessage, IconStar, IconClock,
} from '@tabler/icons-react';

const STATUS_DOT: Record<string, string> = {
    running: 'bg-green-500',
    idle: 'bg-blue-400',
    paused: 'bg-yellow-500',
    error: 'bg-red-500',
    disabled: 'bg-gray-300',
};

const CYCLES = [
    { key: 'discovery', label: 'Run Discovery', icon: IconSearch, description: 'Search for new businesses' },
    { key: 'analysis', label: 'Run Analysis', icon: IconWorld, description: 'Analyse discovered websites' },
    { key: 'signals', label: 'Detect Signals', icon: IconTarget, description: 'Scan for buying signals' },
    { key: 'qualification', label: 'Qualify Leads', icon: IconStar, description: 'Score unqualified leads' },
    { key: 'followups', label: 'Follow-ups', icon: IconClock, description: 'Process overdue follow-ups' },
];

