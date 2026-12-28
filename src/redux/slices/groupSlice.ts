import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

interface UserGroup {
    id: string;
    name: string;
    text_id: string;
    description: string;
    is_active: boolean;
    member_count: number;
    members?: any[];
    created_at: string;
    updated_at: string;
}

interface GroupState {
    groups: UserGroup[];
    currentGroup: UserGroup | null;
    loading: boolean;
    error: string | null;
}

const initialState: GroupState = {
    groups: [],
    currentGroup: null,
    loading: false,
    error: null,
};

export const fetchAllGroups = createAsyncThunk(
    'groups/fetchAll',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get(API_URLS.userGroups);
            return response.data?.results || response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to fetch groups');
        }
    }
);

export const getGroupById = createAsyncThunk(
    'groups/getById',
    async (id: string, { rejectWithValue }) => {
        try {
            const response = await api.get(API_URLS.userGroupDetail(id));
            return response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to fetch group');
        }
    }
);

export const createGroup = createAsyncThunk(
    'groups/create',
    async (data: { name: string; text_id: string; description?: string }, { rejectWithValue }) => {
        try {
            const response = await api.post(API_URLS.userGroups, data);
            return response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'Failed to create group');
        }
    }
);

export const updateGroup = createAsyncThunk(
    'groups/update',
    async ({ id, data }: { id: string; data: Partial<UserGroup> }, { rejectWithValue }) => {
        try {
            const response = await api.patch(API_URLS.userGroupDetail(id), data);
            return response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'Failed to update group');
        }
    }
);

export const deleteGroup = createAsyncThunk(
    'groups/delete',
    async (id: string, { rejectWithValue }) => {
        try {
            await api.delete(API_URLS.userGroupDetail(id));
            return id;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'Failed to delete group');
        }
    }
);

export const addGroupMember = createAsyncThunk(
    'groups/addMember',
    async ({ groupId, userId }: { groupId: string; userId: string }, { rejectWithValue }) => {
        try {
            const response = await api.post(API_URLS.userGroupAddMember(groupId), { user_id: userId });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'Failed to add member');
        }
    }
);

export const removeGroupMember = createAsyncThunk(
    'groups/removeMember',
    async ({ groupId, userId }: { groupId: string; userId: string }, { rejectWithValue }) => {
        try {
            const response = await api.post(API_URLS.userGroupRemoveMember(groupId), { user_id: userId });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'Failed to remove member');
        }
    }
);

const groupSlice = createSlice({
    name: 'groups',
    initialState,
    reducers: {
        resetGroups(state) {
            state.groups = [];
            state.currentGroup = null;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAllGroups.pending, (state) => { state.loading = true; })
            .addCase(fetchAllGroups.fulfilled, (state, action) => {
                state.loading = false;
                state.groups = action.payload;
            })
            .addCase(fetchAllGroups.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(getGroupById.fulfilled, (state, action) => {
                state.currentGroup = action.payload;
            })
            .addCase(createGroup.fulfilled, (state, action) => {
                state.groups.push(action.payload);
            })
            .addCase(updateGroup.fulfilled, (state, action) => {
                const idx = state.groups.findIndex((g) => g.id === action.payload.id);
                if (idx !== -1) state.groups[idx] = action.payload;
            })
            .addCase(deleteGroup.fulfilled, (state, action) => {
                state.groups = state.groups.filter((g) => g.id !== action.payload);
            });
    },
});

export const { resetGroups } = groupSlice.actions;
export default groupSlice.reducer;
