import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

interface Module {
    id: string;
    name: string;
    text_id: string;
    header: string;
    url_path: string;
    icon: string;
    order_no: number;
    is_active: boolean;
    is_non_module: boolean;
    parent: string | null;
    children: Module[];
}

interface Authorization {
    id: string;
    subject: string;
    role: { id: string; name: string; text_id: string };
    scopes: string[];
    actions: string[];
    is_granted: boolean;
}

interface Role {
    id: string;
    name: string;
    text_id: string;
    description: string;
    is_active: boolean;
    members: any[];
    authorizations: Authorization[];
}

interface RbacState {
    authorizedModules: Module[];
    authorizations: Authorization[];
    roles: Role[];
    currentRole: any;
    roleAuthorizations: any[];
    loading: boolean;
    error: string | null;
}

const initialState: RbacState = {
    authorizedModules: [],
    authorizations: [],
    roles: [],
    currentRole: null,
    roleAuthorizations: [],
    loading: false,
    error: null,
};

export const getUserAuthorizedModules = createAsyncThunk(
    'rbac/getUserAuthorizedModules',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get(API_URLS.authorizedModules);
            return response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to fetch authorized modules');
        }
    }
);

export const getUserAuthorizations = createAsyncThunk(
    'rbac/getUserAuthorizations',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get(API_URLS.authorizations);
            return response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to fetch authorizations');
        }
    }
);

export const getAllRolesWithDetails = createAsyncThunk(
    'rbac/getAllRolesWithDetails',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get(API_URLS.roles);
            return response.data?.results || response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to fetch roles');
        }
    }
);

export const getAllSystemAuthorizations = createAsyncThunk(
    'rbac/getAllSystemAuthorizations',
    async (roleId: string, { rejectWithValue }) => {
        try {
            const response = await api.get(API_URLS.systemAuthorizations, {
                params: { role_id: roleId },
            });
            return response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to fetch system authorizations');
        }
    }
);

export const getRoleById = createAsyncThunk(
    'rbac/getRoleById',
    async (id: string, { rejectWithValue }) => {
        try {
            const response = await api.get(API_URLS.roleDetail(id));
            return response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to fetch role');
        }
    }
);

export const createRole = createAsyncThunk(
    'rbac/createRole',
    async (data: { name: string; text_id: string; description?: string }, { rejectWithValue }) => {
        try {
            const response = await api.post(API_URLS.roles, data);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'Failed to create role');
        }
    }
);

