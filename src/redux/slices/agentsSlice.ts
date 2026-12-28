import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

export interface AgentInstance {
    id: string;
    name: string;
    agent_type: string;
    agent_type_name: string;
    status: string;
    description: string;
    configuration: Record<string, any>;
    is_active: boolean;
    last_run_at: string | null;
    total_tasks: number;
    successful_tasks: number;
    failed_tasks: number;
    avg_response_time: number;
    success_rate: number;
    created_by: string | null;
    created_by_name: string | null;
    updated_by: string | null;
    created_at: string;
    updated_at: string;
    recent_tasks?: AgentTask[];
}

export interface AgentTask {
    id: string;
    agent: string;
    agent_name: string;
    title: string;
    description: string;
    task_type: string;
    status: string;
    priority: string;
    input_data: Record<string, any>;
    output_data: Record<string, any>;
    error_message: string;
    started_at: string | null;
    completed_at: string | null;
    duration_seconds: number | null;
    created_by: string | null;
    created_by_name: string | null;
    created_at: string;
    updated_at: string;
}

export interface AgentLog {
    id: string;
    agent: string;
    agent_name: string;
    task: string | null;
    level: string;
    message: string;
    metadata: Record<string, any>;
    created_at: string;
}

export interface AgentStats {
    total_agents: number;
    active: number;
    idle: number;
    errored: number;
    disabled: number;
    total_tasks: number;
    completed_tasks: number;
    failed_tasks: number;
    pending_tasks: number;
    avg_response_time: number;
    overall_success_rate: number;
    by_type: { type: string; count: number }[];
}

interface AgentsState {
    agents: AgentInstance[];
    agent: AgentInstance | null;
    tasks: AgentTask[];
    logs: AgentLog[];
    stats: AgentStats | null;
    loading: boolean;
    error: string | null;
    total: number;
}

const initialState: AgentsState = {
    agents: [],
    agent: null,
    tasks: [],
    logs: [],
    stats: null,
    loading: false,
    error: null,
    total: 0,
};

