import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchDiscoveries, fetchDiscoveryStats, fetchDiscoveryById,
    createDiscovery, deleteDiscovery,
    DiscoveredBusiness,
} from '@/redux/slices/discoverySlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEye, IconTrash,
    IconWorld, IconTarget, IconBulb, IconAlertTriangle,
    IconRobot, IconBuilding, IconGlobe, IconCellSignal4,
} from '@tabler/icons-react';

const STATUS_COLORS: Record<string, string> = {
    new: 'text-blue-600',
    researching: 'text-yellow-600',
    qualified: 'text-green-600',
    converted: 'text-emerald-600',
    rejected: 'text-red-600',
    duplicate: 'text-gray-400',
};

const WEBSITE_QUALITY_COLORS: Record<string, string> = {
    good: 'text-green-600',
    average: 'text-yellow-600',
    poor: 'text-red-600',
    none: 'text-gray-400',
};

const STATUS_OPTIONS = [
    { value: 'new', label: 'New' },
    { value: 'researching', label: 'Researching' },
    { value: 'qualified', label: 'Qualified' },
    { value: 'converted', label: 'Converted to Lead' },
    { value: 'rejected', label: 'Rejected' },
];

const INDUSTRY_OPTIONS = [
    { value: 'Hotels & Hospitality', label: 'Hotels & Hospitality' },
    { value: 'Restaurants & Food', label: 'Restaurants & Food' },
    { value: 'Healthcare', label: 'Healthcare' },
    { value: 'Real Estate', label: 'Real Estate' },
    { value: 'Logistics & Transport', label: 'Logistics & Transport' },
    { value: 'Education & Training', label: 'Education & Training' },
    { value: 'Travel & Tourism', label: 'Travel & Tourism' },
    { value: 'Retail & E-commerce', label: 'Retail & E-commerce' },
    { value: 'Construction', label: 'Construction' },
    { value: 'Fitness & Wellness', label: 'Fitness & Wellness' },
    { value: 'Beauty & Personal Care', label: 'Beauty & Personal Care' },
    { value: 'Professional Services', label: 'Professional Services' },
    { value: 'Financial Services', label: 'Financial Services' },
    { value: 'Startups & Tech', label: 'Startups & Tech' },
    { value: 'Recruitment', label: 'Recruitment' },
    { value: 'Manufacturing', label: 'Manufacturing' },
    { value: 'Automotive', label: 'Automotive' },
];

const emptyForm = {
    name: '', website: '', industry: '', country: '', city: '',
    description: '', status: 'new', business_size: '',
    has_website: true, website_quality: 'average',
    discovery_source: '', opportunity_score: 0, opportunity_summary: '',
    contact_name: '', contact_email: '', contact_role: '',
};

