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

function AccordionItem({
    item, level = 0, roleId, searchQuery = '', forceOpen = false, isViewOnly = false,
}: {
    item: AccordionItemData;
    level?: number;
    roleId: string;
    searchQuery?: string;
    forceOpen?: boolean;
    isViewOnly?: boolean;
}) {
    const [isOpen, setIsOpen] = useState(forceOpen);
    const [isAccessDropdownOpen, setIsAccessDropdownOpen] = useState(false);
    const [isScopeDropdownOpen, setIsScopeDropdownOpen] = useState(false);
    const [currentAccess, setCurrentAccess] = useState(item.is_granted);
    const [currentScope, setCurrentScope] = useState<string[]>(item.scopes || []);
    const [isSaving, setIsSaving] = useState(false);

    const dispatch = useDispatch<AppDispatch>();
    const accessRef = useRef<HTMLDivElement>(null);
    const scopeRef = useRef<HTMLDivElement>(null);

    const hasChildren = item.children && item.children.length > 0;
    const availableScopes = ['Create', 'Read', 'Update', 'Delete'];
    const indentPadding = level * 24;

    useEffect(() => { setCurrentAccess(item.is_granted); }, [item.is_granted]);
    useEffect(() => { setCurrentScope(item.scopes || []); }, [item.scopes]);

    useEffect(() => {
        if (searchQuery && item.name.toLowerCase().includes(searchQuery.toLowerCase())) {
            setIsOpen(true);
        }
    }, [searchQuery, item.name]);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (accessRef.current && !accessRef.current.contains(e.target as Node)) setIsAccessDropdownOpen(false);
            if (scopeRef.current && !scopeRef.current.contains(e.target as Node)) setIsScopeDropdownOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const refreshAuth = async () => {
        await dispatch(getUserAuthorizedModules());
        await dispatch(getUserAuthorizations());
        await dispatch(getAllSystemAuthorizations(roleId));
    };

    const handleAccessChange = async (value: boolean) => {
        setCurrentAccess(value);
        setIsAccessDropdownOpen(false);
        if (!value) setCurrentScope([]);
        setIsSaving(true);

        const updateTree = async (node: AccordionItemData, granted: boolean) => {
            await dispatch(updateRoleAuthorizations({
                roleId,
                data: { text_id: node.text_id, is_granted: granted },
            })).unwrap();
            if (node.children) {
                await Promise.all(node.children.map((c) => updateTree(c, granted)));
            }
        };

        try {
            await updateTree(item, value);
            toast.success('Permissions updated');
            await refreshAuth();
        } catch {
            toast.error('Failed to update access');
            setCurrentAccess(item.is_granted);
            setCurrentScope(item.scopes || []);
        } finally {
            setIsSaving(false);
        }
    };

    const handleScopeChange = async (scope: string) => {
        const newScopes = currentScope.includes(scope)
            ? currentScope.filter((s) => s !== scope)
            : [...currentScope, scope];

        setCurrentScope(newScopes);
        setIsScopeDropdownOpen(false);
        setIsSaving(true);

        try {
            const response = await dispatch(updateRoleAuthorizations({
                roleId,
                data: { text_id: item.text_id, is_granted: item.is_granted, scopes: newScopes },
            })).unwrap();
            if (response.success) {
                toast.success(response.message);
                await refreshAuth();
            }
        } catch {
            setCurrentScope(item.scopes || []);
        } finally {
            setIsSaving(false);
        }
    };

