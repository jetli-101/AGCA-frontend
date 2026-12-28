export const API_URLS = {
    // Auth
    login: '/api/accounts/login/',
    me: '/api/accounts/me/',
    validateToken: '/api/accounts/validate-token/',
    tokenRefresh: '/api/accounts/token/refresh/',

    // Users
    users: '/api/accounts/users/',
    userDetail: (id: string) => `/api/accounts/users/${id}/`,
    userAssignRole: (id: string) => `/api/accounts/users/${id}/assign_role/`,
    userRemoveRole: (id: string) => `/api/accounts/users/${id}/remove_role/`,
    userResetPassword: (id: string) => `/api/accounts/users/${id}/reset_password/`,
    userDeactivate: (id: string) => `/api/accounts/users/${id}/deactivate/`,
    userActivate: (id: string) => `/api/accounts/users/${id}/activate/`,
    userStats: '/api/accounts/users/stats/',

    // Roles
    roles: '/api/accounts/roles/',
    roleDetail: (id: string) => `/api/accounts/roles/${id}/`,
    roleAddMember: (id: string) => `/api/accounts/roles/${id}/add_member/`,
    roleRemoveMember: (id: string) => `/api/accounts/roles/${id}/remove_member/`,

    // Modules
    modules: '/api/accounts/modules/',
    moduleTree: '/api/accounts/modules/tree/',
    moduleFlat: '/api/accounts/modules/flat/',
    moduleDetail: (id: string) => `/api/accounts/modules/${id}/`,

    // RBAC / Authorizations
    authorizedModules: '/api/accounts/authorized-modules/',
    authorizations: '/api/accounts/authorizations/',
    systemAuthorizations: '/api/accounts/system-authorizations/',
    roleAuthorizations: (roleId: string) => `/api/accounts/roles/${roleId}/authorizations/`,

    // User Groups
    userGroups: '/api/accounts/user-groups/',
    userGroupDetail: (id: string) => `/api/accounts/user-groups/${id}/`,
    userGroupAddMember: (id: string) => `/api/accounts/user-groups/${id}/add_member/`,
    userGroupRemoveMember: (id: string) => `/api/accounts/user-groups/${id}/remove_member/`,

    // Agent Types
    agentTypes: '/api/accounts/agent-types/',
    agentTypeDetail: (id: string) => `/api/accounts/agent-types/${id}/`,
    agentTypeAssignRole: (id: string) => `/api/accounts/agent-types/${id}/assign_role/`,
    agentTypeRemoveRole: (id: string) => `/api/accounts/agent-types/${id}/remove_role/`,
    agentTypeAddPermission: (id: string) => `/api/accounts/agent-types/${id}/add_permission/`,
    agentTypeRemovePermission: (id: string) => `/api/accounts/agent-types/${id}/remove_permission/`,

    // Audit Logs
    auditLogs: '/api/accounts/audit-logs/',
    auditLogDetail: (id: string) => `/api/accounts/audit-logs/${id}/`,
    auditLogStats: '/api/accounts/audit-logs/stats/',

    // Leads
    leads: '/api/leads/leads/',
    leadDetail: (id: string) => `/api/leads/leads/${id}/`,
    leadStats: '/api/leads/leads/stats/',
    leadConvert: (id: string) => `/api/leads/leads/${id}/convert/`,
    leadMarkLost: (id: string) => `/api/leads/leads/${id}/mark_lost/`,
    leadAddActivity: (id: string) => `/api/leads/leads/${id}/add_activity/`,
    leadSources: '/api/leads/sources/',
    leadTags: '/api/leads/tags/',

    // Companies
    companies: '/api/leads/companies/',
    companyDetail: (id: string) => `/api/leads/companies/${id}/`,
    companyStats: '/api/leads/companies/stats/',

    // Clients
    clients: '/api/leads/clients/',
    clientDetail: (id: string) => `/api/leads/clients/${id}/`,
    clientStats: '/api/leads/clients/stats/',

    // Pipeline
    pipelineStages: '/api/pipeline/stages/',
    pipelineStageDetail: (id: string) => `/api/pipeline/stages/${id}/`,
    deals: '/api/pipeline/deals/',
    dealDetail: (id: string) => `/api/pipeline/deals/${id}/`,
    dealStats: '/api/pipeline/deals/stats/',
    dealBoard: '/api/pipeline/deals/board/',
    dealMoveStage: (id: string) => `/api/pipeline/deals/${id}/move_stage/`,
    dealAddActivity: (id: string) => `/api/pipeline/deals/${id}/add_activity/`,

    // Outreach
    outreachTemplates: '/api/outreach/templates/',
    outreachTemplateDetail: (id: string) => `/api/outreach/templates/${id}/`,
    outreachCampaigns: '/api/outreach/campaigns/',
    outreachCampaignDetail: (id: string) => `/api/outreach/campaigns/${id}/`,
    outreachCampaignStats: '/api/outreach/campaigns/stats/',
    outreachMessages: '/api/outreach/messages/',
    outreachMessageDetail: (id: string) => `/api/outreach/messages/${id}/`,
    outreachMessageMarkSent: (id: string) => `/api/outreach/messages/${id}/mark_sent/`,
    outreachFollowUps: '/api/outreach/follow-ups/',
    outreachFollowUpDetail: (id: string) => `/api/outreach/follow-ups/${id}/`,
    outreachFollowUpComplete: (id: string) => `/api/outreach/follow-ups/${id}/complete/`,
    outreachFollowUpStats: '/api/outreach/follow-ups/stats/',

    // Proposals
    proposals: '/api/outreach/proposals/',
    proposalDetail: (id: string) => `/api/outreach/proposals/${id}/`,
    proposalStats: '/api/outreach/proposals/stats/',
    proposalApprove: (id: string) => `/api/outreach/proposals/${id}/approve/`,
    proposalSend: (id: string) => `/api/outreach/proposals/${id}/send/`,
    proposalAccepted: (id: string) => `/api/outreach/proposals/${id}/mark_accepted/`,
    proposalRejected: (id: string) => `/api/outreach/proposals/${id}/mark_rejected/`,

    // Discovery
    discoveredBusinesses: '/api/discovery/businesses/',
    discoveredBusinessDetail: (id: string) => `/api/discovery/businesses/${id}/`,
    discoveredBusinessStats: '/api/discovery/businesses/stats/',
    buyingSignals: '/api/discovery/signals/',
    buyingSignalDetail: (id: string) => `/api/discovery/signals/${id}/`,
    websiteAnalyses: '/api/discovery/website-analyses/',

    // Agents
    agentInstances: '/api/agents/instances/',
    agentInstanceDetail: (id: string) => `/api/agents/instances/${id}/`,
    agentInstanceStats: '/api/agents/instances/stats/',
    agentInstanceToggle: (id: string) => `/api/agents/instances/${id}/toggle_status/`,
    agentInstanceDisable: (id: string) => `/api/agents/instances/${id}/disable/`,
    agentInstanceRunTask: (id: string) => `/api/agents/instances/${id}/run_task/`,
    agentTasks: '/api/agents/tasks/',
    agentTaskDetail: (id: string) => `/api/agents/tasks/${id}/`,
    agentTaskExecute: (id: string) => `/api/agents/tasks/${id}/execute/`,
    agentTaskCancel: (id: string) => `/api/agents/tasks/${id}/cancel/`,
    agentTaskStats: '/api/agents/tasks/stats/',
    agentLogs: '/api/agents/logs/',
    agentAiBossTrigger: '/api/agents/ai-boss/trigger/',
    agentCycleTrigger: (cycle: string) => `/api/agents/cycles/${cycle}/trigger/`,
    agentSystemHealth: '/api/agents/health/',
    agentVoiceChat: '/api/agents/voice/chat/',

    // Analytics
    analytics: '/api/analytics/',

    // Competitors
    competitors: '/api/competitors/',
};
