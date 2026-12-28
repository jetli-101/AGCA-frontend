'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    IconChevronDown, IconChevronRight, IconCircleCheckFilled,
    IconCircleXFilled, IconCheck, IconX, IconSearch, IconLoader2,
} from '@tabler/icons-react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/redux/store';
import {
    getAllSystemAuthorizations,
    getUserAuthorizedModules,
    getUserAuthorizations,
    updateRoleAuthorizations,
} from '@/redux/slices/rbacSlice';
import { toast } from 'react-toastify';

type AccordionItemData = {
    id: string;
    name: string;
    text_id: string;
    is_granted: boolean;
    scopes: string[];
    actions: string;
    children?: AccordionItemData[];
};

