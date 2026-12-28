import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    getRoleById,
    getAllSystemAuthorizations,
    updateRole,
    addRoleMember,
    removeRoleMember,
} from '@/redux/slices/rbacSlice';
import { fetchAllUsers } from '@/redux/slices/userSlice';
import { RolesAccordion } from '@/components/RolesAccordion';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import Tab from '@/components/Tab';
import BreadCrumb from '@/components/BreadCrumb';
import { TextInput, TextAreaInput, SelectInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import {
    IconArrowLeft, IconLoader2, IconPlus, IconTrash,
} from '@tabler/icons-react';

