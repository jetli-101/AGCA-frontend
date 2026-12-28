import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchAgents, fetchAgentStats, fetchAgentById, createAgent, updateAgent, deleteAgent,
    toggleAgentStatus, disableAgent, fetchAgentTasks, fetchAgentLogs,
    AgentInstance, AgentTask,
} from '@/redux/slices/agentsSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconTrash,
    IconRobot, IconPlayerPlay, IconPlayerPause, IconBan,
    IconCheck, IconAlertTriangle, IconClock, IconActivity,
} from '@tabler/icons-react';

const STATUS_COLORS: Record<string, string> = {
    running: 'text-green-600',
    idle: 'text-blue-600',
    paused: 'text-yellow-600',
    error: 'text-red-600',
    disabled: 'text-gray-400',
};

const STATUS_OPTIONS = [
    { value: 'idle', label: 'Idle' },
    { value: 'running', label: 'Running' },
    { value: 'paused', label: 'Paused' },
    { value: 'error', label: 'Error' },
    { value: 'disabled', label: 'Disabled' },
];

const TASK_STATUS_COLORS: Record<string, string> = {
    completed: 'text-green-600',
    in_progress: 'text-blue-600',
    pending: 'text-yellow-600',
    failed: 'text-red-600',
    cancelled: 'text-gray-400',
};

const LOG_LEVEL_COLORS: Record<string, string> = {
    info: 'text-blue-600',
    warning: 'text-yellow-600',
    error: 'text-red-600',
    debug: 'text-gray-400',
};

const emptyForm = {
    agent_type: '',
    name: '',
    status: 'idle',
    description: '',
    is_active: true,
};

