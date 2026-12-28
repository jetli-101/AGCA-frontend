import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchProposals, fetchProposalStats, fetchProposalById,
    createProposal, updateProposal, deleteProposal,
    approveProposal, sendProposal, markProposalAccepted, markProposalRejected,
    Proposal,
} from '@/redux/slices/proposalSlice';
import { fetchCompanies } from '@/redux/slices/companySlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconTrash,
    IconFileDescription, IconCheck, IconSend, IconX,
    IconCurrencyDollar, IconClock, IconRobot, IconShieldCheck,
} from '@tabler/icons-react';

const STATUS_COLORS: Record<string, string> = {
    draft: 'text-gray-500',
    pending_review: 'text-yellow-600',
    approved: 'text-blue-600',
    sent: 'text-purple-600',
    accepted: 'text-green-600',
    rejected: 'text-red-600',
    expired: 'text-gray-400',
};

const STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'pending_review', label: 'Pending Review' },
    { value: 'approved', label: 'Approved' },
    { value: 'sent', label: 'Sent' },
    { value: 'accepted', label: 'Accepted' },
    { value: 'rejected', label: 'Rejected' },
];

const TYPE_OPTIONS = [
    { value: 'software_development', label: 'Software Development' },
    { value: 'website_development', label: 'Website Development' },
    { value: 'mobile_application', label: 'Mobile Application' },
    { value: 'ecommerce_platform', label: 'E-Commerce Platform' },
    { value: 'saas_product', label: 'SaaS Product' },
    { value: 'ai_integration', label: 'AI Integration' },
    { value: 'business_automation', label: 'Business Automation' },
    { value: 'digital_transformation', label: 'Digital Transformation' },
    { value: 'consulting', label: 'Consulting' },
    { value: 'other', label: 'Other' },
];

const COMPLEXITY_OPTIONS = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'enterprise', label: 'Enterprise' },
];

const emptyForm = {
    title: '',
    company: '',
    proposal_type: 'software_development',
    status: 'draft',
    complexity: 'medium',
    estimated_value: '',
    currency: 'USD',
    estimated_timeline: '',
    client_background: '',
    business_problem: '',
    proposed_solution: '',
    recommended_technology: '',
    key_features: '',
    business_benefits: '',
    notes: '',
    expires_at: '',
};

