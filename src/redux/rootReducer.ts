import { combineReducers } from '@reduxjs/toolkit';
import themeConfigReducer from './slices/themeConfigSlice';
import authReducer from './slices/authSlice';
import leadsReducer from './slices/leadsSlice';
import agentsReducer from './slices/agentsSlice';
import outreachReducer from './slices/outreachSlice';
import rbacReducer from './slices/rbacSlice';
import userReducer from './slices/userSlice';
import modulesReducer from './slices/modulesSlice';
import groupReducer from './slices/groupSlice';
import auditLogReducer from './slices/auditLogSlice';
import companyReducer from './slices/companySlice';
import pipelineReducer from './slices/pipelineSlice';
import clientReducer from './slices/clientSlice';
import proposalReducer from './slices/proposalSlice';
import discoveryReducer from './slices/discoverySlice';

const rootReducer = combineReducers({
    themeConfig: themeConfigReducer,
    auth: authReducer,
    leads: leadsReducer,
    agents: agentsReducer,
    outreach: outreachReducer,
    rbac: rbacReducer,
    users: userReducer,
    modules: modulesReducer,
    groups: groupReducer,
    auditLogs: auditLogReducer,
    companies: companyReducer,
    pipeline: pipelineReducer,
    clients: clientReducer,
    proposals: proposalReducer,
    discovery: discoveryReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
