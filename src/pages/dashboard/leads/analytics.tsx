import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchLeadStats } from '@/redux/slices/leadsSlice';
import BreadCrumb from '@/components/BreadCrumb';
import Tab from '@/components/Tab';
import { useState } from 'react';
import {
    IconUsers, IconTarget, IconTrendingUp, IconCurrencyDollar,
    IconStar, IconCalendarEvent, IconCheck, IconX, IconAlertTriangle,
} from '@tabler/icons-react';
import {
    BarChart, Bar, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell,
} from 'recharts';

const SERIES_BLUE = '#257de0';
const SERIES_ORANGE = '#f47230';
const SERIES_AQUA = '#00b894';

const STATUS_COLORS: Record<string, string> = {
    new: '#3b82f6',
    contacted: '#f59e0b',
    qualified: '#22c55e',
    unqualified: '#6b7280',
    nurturing: '#8b5cf6',
    converted: '#10b981',
    lost: '#ef4444',
};

function formatLabel(str: string) {
    return str.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

