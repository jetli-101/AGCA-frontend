import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAllUsers, createUser, updateUser, deactivateUser, activateUser, resetUserPassword, User } from '@/redux/slices/userSlice';
import { getAllRolesWithDetails } from '@/redux/slices/rbacSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconLock, IconLockOpen, IconUsers,
    IconShield, IconActivity, IconAlertCircle, IconKey, IconRefresh,
} from '@tabler/icons-react';

