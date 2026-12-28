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

export const updateRole = createAsyncThunk(
    'rbac/updateRole',
    async ({ id, data }: { id: string; data: Partial<Role> }, { rejectWithValue }) => {
        try {
            const response = await api.patch(API_URLS.roleDetail(id), data);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'Failed to update role');
        }
    }
);

export const deleteRole = createAsyncThunk(
    'rbac/deleteRole',
    async (id: string, { rejectWithValue }) => {
        try {
            await api.delete(API_URLS.roleDetail(id));
            return id;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'Failed to delete role');
        }
    }
);

export const updateRoleAuthorizations = createAsyncThunk(
    'rbac/updateRoleAuthorizations',
    async ({ roleId, data }: { roleId: string; data: any }, { rejectWithValue }) => {
        try {
            const response = await api.patch(API_URLS.roleAuthorizations(roleId), data);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'Failed to update authorizations');
        }
    }
);

export const addRoleMember = createAsyncThunk(
    'rbac/addRoleMember',
    async ({ roleId, userId }: { roleId: string; userId: string }, { rejectWithValue }) => {
        try {
            const response = await api.post(API_URLS.roleAddMember(roleId), { user_id: userId });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'Failed to add member');
        }
    }
);

export const removeRoleMember = createAsyncThunk(
    'rbac/removeRoleMember',
    async ({ roleId, userId }: { roleId: string; userId: string }, { rejectWithValue }) => {
        try {
            const response = await api.post(API_URLS.roleRemoveMember(roleId), { user_id: userId });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'Failed to remove member');
        }
    }
);

const rbacSlice = createSlice({
    name: 'rbac',
    initialState,
    reducers: {
        resetRbac(state) {
            state.authorizedModules = [];
            state.authorizations = [];
            state.roles = [];
            state.currentRole = null;
            state.roleAuthorizations = [];
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getUserAuthorizedModules.pending, (state) => {
                state.loading = true;
            })
            .addCase(getUserAuthorizedModules.fulfilled, (state, action) => {
                state.loading = false;
                state.authorizedModules = action.payload;
            })
            .addCase(getUserAuthorizedModules.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(getUserAuthorizations.fulfilled, (state, action) => {
                state.authorizations = action.payload;
            })
            .addCase(getRoleById.pending, (state) => {
                state.loading = true;
            })
            .addCase(getRoleById.fulfilled, (state, action) => {
                state.loading = false;
                state.currentRole = action.payload;
            })
            .addCase(getRoleById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(getAllRolesWithDetails.pending, (state) => {
                state.loading = true;
            })
            .addCase(getAllRolesWithDetails.fulfilled, (state, action) => {
                state.loading = false;
                state.roles = action.payload;
            })
            .addCase(getAllRolesWithDetails.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(getAllSystemAuthorizations.pending, (state) => {
                state.loading = true;
            })
            .addCase(getAllSystemAuthorizations.fulfilled, (state, action) => {
                state.loading = false;
                state.roleAuthorizations = action.payload;
            })
            .addCase(getAllSystemAuthorizations.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(createRole.fulfilled, (state, action) => {
                state.roles.push(action.payload);
            })
            .addCase(updateRole.fulfilled, (state, action) => {
                const idx = state.roles.findIndex((r) => r.id === action.payload.id);
                if (idx !== -1) state.roles[idx] = action.payload;
            })
            .addCase(deleteRole.fulfilled, (state, action) => {
                state.roles = state.roles.filter((r) => r.id !== action.payload);
            });
    },
});

export const { resetRbac } = rbacSlice.actions;
export default rbacSlice.reducer;
