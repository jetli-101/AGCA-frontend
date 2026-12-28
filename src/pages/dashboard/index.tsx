import { useEffect, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { setPageTitle } from '@/redux/slices/themeConfigSlice';
import { fetchLeadStats } from '@/redux/slices/leadsSlice';
import { fetchAgents, fetchAgentStats } from '@/redux/slices/agentsSlice';
import { fetchDiscoveryStats } from '@/redux/slices/discoverySlice';
import { fetchDealStats } from '@/redux/slices/pipelineSlice';
import { fetchClientStats } from '@/redux/slices/clientSlice';
import {
    IconUsers, IconFlame, IconTrendingUp, IconSend,
    IconWorld, IconRobot, IconTarget, IconChartBar,
    IconArrowUpRight, IconArrowDownRight, IconPlayerPlay,
    IconSearch, IconMapPin, IconBuilding, IconActivity,
    IconEye, IconStarFilled, IconBolt, IconClock,
    IconCircleDot, IconBrain, IconRefresh,
} from '@tabler/icons-react';

const POLL_INTERVAL = 30000;

