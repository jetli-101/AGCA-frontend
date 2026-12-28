import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';

interface ModuleItem {
    id: string;
    name: string;
    text_id: string;
    description: string;
    header: string;
    is_active: boolean;
    module_type: string | null;
    module_type_name: string | null;
    parent: string | null;
    url_path: string;
    icon: string;
    order_no: number;
    is_non_module: boolean;
}

interface ModulesState {
    modules: ModuleItem[];
    currentModule: ModuleItem | null;
    loading: boolean;
    error: string | null;
}

const initialState: ModulesState = {
    modules: [],
    currentModule: null,
    loading: false,
    error: null,
};

export const fetchAllModules = createAsyncThunk(
    'modules/fetchAll',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get(API_URLS.modules);
            return response.data?.results || response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to fetch modules');
        }
    }
);

export const createModule = createAsyncThunk(
    'modules/create',
    async (data: Partial<ModuleItem>, { rejectWithValue }) => {
        try {
            const response = await api.post(API_URLS.modules, data);
            return response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'Failed to create module');
        }
    }
);

export const updateModule = createAsyncThunk(
    'modules/update',
    async ({ id, data }: { id: string; data: Partial<ModuleItem> }, { rejectWithValue }) => {
        try {
            const response = await api.patch(API_URLS.moduleDetail(id), data);
            return response.data?.data || response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'Failed to update module');
        }
    }
);

export const deleteModule = createAsyncThunk(
    'modules/delete',
    async (id: string, { rejectWithValue }) => {
        try {
            await api.delete(API_URLS.moduleDetail(id));
            return id;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'Failed to delete module');
        }
    }
);

const modulesSlice = createSlice({
    name: 'modules',
    initialState,
    reducers: {
        resetModules(state) {
            state.modules = [];
            state.currentModule = null;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAllModules.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchAllModules.fulfilled, (state, action) => {
                state.loading = false;
                state.modules = action.payload;
            })
            .addCase(fetchAllModules.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(createModule.fulfilled, (state, action) => {
                state.modules.push(action.payload);
            })
            .addCase(updateModule.fulfilled, (state, action) => {
                const idx = state.modules.findIndex((m) => m.id === action.payload.id);
                if (idx !== -1) state.modules[idx] = action.payload;
            })
            .addCase(deleteModule.fulfilled, (state, action) => {
                state.modules = state.modules.filter((m) => m.id !== action.payload);
            });
    },
});

export const { resetModules } = modulesSlice.actions;
export default modulesSlice.reducer;
