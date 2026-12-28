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

    const highlightMatch = (text: string) => {
        if (!searchQuery) return text;
        const regex = new RegExp(`(${searchQuery})`, 'gi');
        return text.split(regex).map((part, i) =>
            part.toLowerCase() === searchQuery.toLowerCase()
                ? <span key={i} className="bg-yellow-200">{part}</span>
                : part
        );
    };

    return (
        <>
            <div className={`border-b border-gray-200 ${level > 0 ? 'bg-gray-50' : 'bg-white'}`}>
                <div className="grid grid-cols-12 items-center transition-colors duration-150 hover:bg-gray-50">
                    <div className="col-span-5 flex items-center">
                        <div className="flex items-center px-4 py-3 text-left text-sm font-medium text-gray-900" style={{ paddingLeft: `${indentPadding + 16}px` }}>
                            {hasChildren ? (
                                <button type="button" onClick={() => setIsOpen(!isOpen)} className="mr-2 flex items-center justify-center">
                                    {isOpen
                                        ? <IconChevronDown className="h-4 w-4 text-gray-500" />
                                        : <IconChevronRight className="h-4 w-4 text-gray-500" />
                                    }
                                </button>
                            ) : (
                                <div className="w-6" />
                            )}
                            <span>{highlightMatch(item.name)}</span>
                        </div>
                    </div>

                    <div className="relative col-span-2 px-4" ref={accessRef}>
                        <div
                            onClick={(e) => { e.stopPropagation(); if (!isViewOnly) setIsAccessDropdownOpen(!isAccessDropdownOpen); }}
                            className={`relative mx-4 my-2 flex items-center justify-center rounded px-2 py-1 transition-colors ${!isViewOnly ? 'cursor-pointer hover:bg-gray-200' : 'cursor-default'} bg-gray-100`}
                        >
                            {currentAccess ? (
                                <div className="flex items-center text-emerald-600">
                                    <IconCircleCheckFilled className="mr-1 h-4 w-4" />
                                    <span className="text-sm">Yes</span>
                                </div>
                            ) : (
                                <div className="flex items-center text-red-500">
                                    <IconCircleXFilled className="mr-1 h-4 w-4" />
                                    <span className="text-sm">No</span>
                                </div>
                            )}
                        </div>
                        {!isViewOnly && isAccessDropdownOpen && (
                            <div className="absolute z-10 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-lg">
                                <div className="flex cursor-pointer items-center p-2 hover:bg-gray-100" onClick={() => handleAccessChange(true)}>
                                    <IconCheck className="mr-1 h-4 w-4 text-emerald-600" /><span className="text-sm">Yes</span>
                                </div>
                                <div className="flex cursor-pointer items-center p-2 hover:bg-gray-100" onClick={() => handleAccessChange(false)}>
                                    <IconX className="mr-1 h-4 w-4 text-red-500" /><span className="text-sm">No</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="relative col-span-5 px-4" ref={scopeRef}>
                        <div
                            onClick={(e) => { e.stopPropagation(); if (!isViewOnly) setIsScopeDropdownOpen(!isScopeDropdownOpen); }}
                            className={`mx-4 my-2 flex items-center rounded px-2 py-1 transition-colors ${!isViewOnly ? 'cursor-pointer hover:bg-gray-200' : 'cursor-default'} bg-gray-100`}
                        >
                            <span className="truncate text-sm text-gray-700">
                                {Array.isArray(currentScope) && currentScope.length > 0 ? currentScope.join(', ') : 'None'}
                            </span>
                        </div>
                        {!isViewOnly && isScopeDropdownOpen && (
                            <div className="absolute z-10 mt-1 rounded-md border border-gray-200 bg-white p-2 shadow-lg">
                                {availableScopes.map((scope) => (
                                    <div key={scope} className="flex cursor-pointer items-center p-2 hover:bg-gray-100" onClick={() => handleScopeChange(scope)}>
                                        {currentScope.includes(scope) && <IconCheck className="mr-1 h-4 w-4 text-emerald-600" />}
                                        <span className={currentScope.includes(scope) ? 'text-emerald-600 text-sm' : 'text-sm'}>{scope}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {hasChildren && isOpen && item.children!.map((child) => (
                <AccordionItem
                    key={child.id}
                    item={child}
                    level={level + 1}
                    roleId={roleId}
                    searchQuery={searchQuery}
                    forceOpen={forceOpen || (!!searchQuery && child.name.toLowerCase().includes(searchQuery.toLowerCase()))}
                    isViewOnly={isViewOnly}
                />
            ))}

            {isSaving && (
                <div className="flex items-center justify-center py-2">
                    <IconLoader2 className="h-5 w-5 animate-spin text-orange-500" />
                </div>
            )}
        </>
    );
}

export function RolesAccordion({
    items, roleId, isViewOnly = false, className = '',
}: {
    items: AccordionItemData[];
    roleId: string;
    isViewOnly?: boolean;
    className?: string;
}) {
    const [searchQuery, setSearchQuery] = useState('');

    const filteredItems = useMemo(() => {
        if (!searchQuery) return items;
        const q = searchQuery.toLowerCase();
        const filter = (list: AccordionItemData[]): AccordionItemData[] =>
            list.filter((item) =>
                item.name.toLowerCase().includes(q) ||
                (item.children ? filter(item.children).length > 0 : false)
            );
        return filter(items);
    }, [items, searchQuery]);

    return (
        <div className={`rounded-md border border-gray-200 bg-white ${className}`}>
            <div className="sticky top-0 z-10 border-b border-gray-200 bg-white p-4">
                <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <IconSearch className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search modules..."
                        className="block w-full rounded-md border border-gray-300 bg-white py-2 pl-10 pr-3 text-sm placeholder-gray-500 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="sticky top-16 z-10 grid grid-cols-12 border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                <div className="col-span-5 px-4 py-3">Module</div>
                <div className="col-span-2 px-4 py-3 text-center">Access</div>
                <div className="col-span-5 px-4 py-3">Scope</div>
            </div>

            <div className="max-h-[calc(100vh-280px)] divide-y divide-gray-200 overflow-y-auto">
                {filteredItems.length > 0 ? (
                    filteredItems.map((item) => (
                        <AccordionItem
                            key={item.id}
                            item={item}
                            roleId={roleId}
                            searchQuery={searchQuery}
                            forceOpen={!!searchQuery && item.name.toLowerCase().includes(searchQuery.toLowerCase())}
                            isViewOnly={isViewOnly}
                        />
                    ))
                ) : (
                    <div className="p-6 text-center text-sm text-gray-500">No modules found</div>
                )}
            </div>
        </div>
    );
}
