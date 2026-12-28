import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchCompanies, fetchCompanyStats, fetchCompanyById,
    createCompany, updateCompany, deleteCompany,
    Company,
} from '@/redux/slices/companySlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconTrash,
    IconBuilding, IconWorld, IconUsers, IconCurrencyDollar,
    IconBriefcase, IconCheck, IconTarget, IconMail, IconPhone,
} from '@tabler/icons-react';

const SIZE_OPTIONS = [
    { value: '1-10', label: '1-10' },
    { value: '11-50', label: '11-50' },
    { value: '50-100', label: '50-100' },
    { value: '100-200', label: '100-200' },
    { value: '200-500', label: '200-500' },
    { value: '500-1000', label: '500-1,000' },
    { value: '1000-5000', label: '1,000-5,000' },
    { value: '5000+', label: '5,000+' },
];

const emptyForm = {
    name: '', website: '', industry: '', size: '', description: '',
    logo_url: '', linkedin_url: '', phone: '', email: '',
    address: '', city: '', state: '', country: '',
    annual_revenue: '', currency: 'USD', founded_year: '',
    is_client: false,
};

