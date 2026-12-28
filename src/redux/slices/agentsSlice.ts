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

export const fetchAgents = createAsyncThunk('agents/fetchAgents', async (params?: Record<string, any>) => {
    const response = await api.get(API_URLS.agentInstances, { params });
    return response.data;
});

export const fetchAgentById = createAsyncThunk('agents/fetchAgentById', async (id: string) => {
    const response = await api.get(API_URLS.agentInstanceDetail(id));
    return response.data;
});

export const fetchAgentStats = createAsyncThunk('agents/fetchAgentStats', async () => {
    const response = await api.get(API_URLS.agentInstanceStats);
    return response.data;
});

export const createAgent = createAsyncThunk('agents/createAgent', async (data: Record<string, any>) => {
    const response = await api.post(API_URLS.agentInstances, data);
    return response.data;
});

export const updateAgent = createAsyncThunk('agents/updateAgent', async ({ id, data }: { id: string; data: Record<string, any> }) => {
    const response = await api.put(API_URLS.agentInstanceDetail(id), data);
    return response.data;
});

export const deleteAgent = createAsyncThunk('agents/deleteAgent', async (id: string) => {
    await api.delete(API_URLS.agentInstanceDetail(id));
    return id;
});

export const toggleAgentStatus = createAsyncThunk('agents/toggleStatus', async (id: string) => {
    const response = await api.post(API_URLS.agentInstanceToggle(id));
    return response.data;
});

export const disableAgent = createAsyncThunk('agents/disableAgent', async (id: string) => {
    const response = await api.post(API_URLS.agentInstanceDisable(id));
    return response.data;
});

export const fetchAgentTasks = createAsyncThunk('agents/fetchTasks', async (params?: Record<string, any>) => {
    const response = await api.get(API_URLS.agentTasks, { params });
    return response.data;
});

export const fetchAgentLogs = createAsyncThunk('agents/fetchLogs', async (params?: Record<string, any>) => {
    const response = await api.get(API_URLS.agentLogs, { params });
    return response.data;
});

const agentsSlice = createSlice({
    name: 'agents',
    initialState,
    reducers: {
        clearAgentError: (state) => { state.error = null; },
        clearAgent: (state) => { state.agent = null; },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAgents.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchAgents.fulfilled, (state, action) => {
                state.loading = false;
                state.agents = action.payload.results || action.payload;
                state.total = action.payload.count || (action.payload.results || action.payload).length;
            })
            .addCase(fetchAgents.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Failed to fetch agents'; })
            .addCase(fetchAgentById.pending, (state) => { state.loading = true; })
            .addCase(fetchAgentById.fulfilled, (state, action) => { state.loading = false; state.agent = action.payload; })
            .addCase(fetchAgentById.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Failed to fetch agent'; })
            .addCase(fetchAgentStats.fulfilled, (state, action) => { state.stats = action.payload; })
            .addCase(createAgent.fulfilled, (state, action) => { state.agents.unshift(action.payload); state.total += 1; })
            .addCase(updateAgent.fulfilled, (state, action) => {
                const idx = state.agents.findIndex((a) => a.id === action.payload.id);
                if (idx !== -1) state.agents[idx] = action.payload;
                if (state.agent?.id === action.payload.id) state.agent = action.payload;
            })
            .addCase(deleteAgent.fulfilled, (state, action) => {
                state.agents = state.agents.filter((a) => a.id !== action.payload);
                state.total -= 1;
            })
            .addCase(toggleAgentStatus.fulfilled, (state, action) => {
                const idx = state.agents.findIndex((a) => a.id === action.payload.id);
                if (idx !== -1) state.agents[idx] = action.payload;
            })
            .addCase(disableAgent.fulfilled, (state, action) => {
                const idx = state.agents.findIndex((a) => a.id === action.payload.id);
                if (idx !== -1) state.agents[idx] = action.payload;
            })
            .addCase(fetchAgentTasks.fulfilled, (state, action) => {
                state.tasks = action.payload.results || action.payload;
            })
            .addCase(fetchAgentLogs.fulfilled, (state, action) => {
                state.logs = action.payload.results || action.payload;
            });
    },
});

export const { clearAgentError, clearAgent } = agentsSlice.actions;
export default agentsSlice.reducer;
