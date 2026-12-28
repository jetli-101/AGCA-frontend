import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import {
    IconSearch,
    IconPrinter,
    IconFileTypeCsv,
    IconFileSpreadsheet,
    IconFileTypePdf,
    IconChevronLeft,
    IconChevronRight,
    IconChevronUp,
    IconChevronDown,
    IconSelector,
    IconDotsVertical,
    IconRefresh,
    IconLoader2,
} from '@tabler/icons-react';

export interface Column<T = any> {
    accessor: string;
    title: string;
    sortable?: boolean;
    render?: (row: T, index: number) => React.ReactNode;
    width?: string;
    className?: string;
}

interface DataGridProps<T = any> {
    columns: Column<T>[];
    data: T[];
    title?: string;
    searchable?: boolean;
    sortable?: boolean;
    paginate?: boolean;
    rowsPerPage?: number;
    exportable?: boolean;
    printable?: boolean;
    onRowClick?: (row: T) => void;
    actions?: (row: T) => React.ReactNode;
    loading?: boolean;
    onRefresh?: () => void;
    emptyMessage?: string;
    idAccessor?: string;
}

function getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((acc, key) => acc?.[key], obj);
}

export default function DataGrid<T extends Record<string, any>>({
    columns,
    data,
    title,
    searchable = true,
    sortable = true,
    paginate = true,
    rowsPerPage = 10,
    exportable = true,
    printable = true,
    onRowClick,
    actions,
    loading = false,
    onRefresh,
    emptyMessage = 'No records found',
    idAccessor = 'id',
}: DataGridProps<T>) {
    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
    const [openAction, setOpenAction] = useState<string | null>(null);
    const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number } | null>(null);
    const tableRef = useRef<HTMLTableElement>(null);
    const actionBtnRef = useRef<HTMLButtonElement | null>(null);

    const openActionMenu = useCallback((rowKey: string, btnEl: HTMLButtonElement) => {
        if (openAction === rowKey) {
            setOpenAction(null);
            setDropdownPos(null);
            return;
        }
        const rect = btnEl.getBoundingClientRect();
        setDropdownPos({ top: rect.bottom + 4, left: rect.right - 140 });
        setOpenAction(rowKey);
    }, [openAction]);

    const closeActionMenu = useCallback(() => {
        setOpenAction(null);
        setDropdownPos(null);
    }, []);

    const filtered = useMemo(() => {
        if (!search.trim()) return data;
        const q = search.toLowerCase();
        return data.filter((row) =>
            columns.some((col) => {
                const val = getNestedValue(row, col.accessor);
                return val !== undefined && val !== null && String(val).toLowerCase().includes(q);
            })
        );
    }, [data, search, columns]);

    const sorted = useMemo(() => {
        if (!sortKey) return filtered;
        return [...filtered].sort((a, b) => {
            const aVal = getNestedValue(a, sortKey);
            const bVal = getNestedValue(b, sortKey);
            if (aVal == null) return 1;
            if (bVal == null) return -1;
            const cmp = typeof aVal === 'number' ? aVal - bVal : String(aVal).localeCompare(String(bVal));
            return sortDir === 'asc' ? cmp : -cmp;
        });
    }, [filtered, sortKey, sortDir]);

    const totalPages = paginate ? Math.ceil(sorted.length / rowsPerPage) : 1;
    const paged = paginate ? sorted.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage) : sorted;

    const handleSort = (accessor: string) => {
        if (sortKey === accessor) {
            setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(accessor);
            setSortDir('asc');
        }
        setCurrentPage(1);
    };

    const exportCSV = () => {
        const header = columns.map((c) => c.title).join(',');
        const rows = sorted.map((row) => columns.map((c) => `"${getNestedValue(row, c.accessor) ?? ''}"`).join(','));
        const csv = [header, ...rows].join('\n');
        downloadFile(csv, 'smoothsurf-export.csv', 'text/csv');
    };

    const exportJSON = () => {
        const json = JSON.stringify(sorted, null, 2);
        downloadFile(json, 'smoothsurf-export.json', 'application/json');
    };

    const downloadFile = (content: string, filename: string, type: string) => {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handlePrint = () => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;
        const tableHTML = `
            <html>
            <head>
                <title>${title || 'SmoothSurf AI'} - Print</title>
                <style>
                    body { font-family: system-ui, sans-serif; padding: 20px; }
                    h1 { font-size: 18px; color: #ea580c; margin-bottom: 4px; }
                    p { font-size: 12px; color: #6b7280; margin-bottom: 16px; }
                    table { width: 100%; border-collapse: collapse; }
                    th { background: #fff7ed; color: #ea580c; padding: 8px 12px; text-align: left; font-size: 12px; font-weight: 600; border-bottom: 2px solid #fed7aa; }
                    td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; color: #374151; }
                    tr:nth-child(even) td { background: #fafafa; }
                    .footer { margin-top: 20px; font-size: 11px; color: #9ca3af; text-align: center; }
                </style>
            </head>
            <body>
                <h1>${title || 'SmoothSurf AI'}</h1>
                <p>Generated on ${new Date().toLocaleDateString()} | ${sorted.length} records</p>
                <table>
                    <thead><tr>${columns.map((c) => `<th>${c.title}</th>`).join('')}</tr></thead>
                    <tbody>${sorted.map((row) => `<tr>${columns.map((c) => `<td>${getNestedValue(row, c.accessor) ?? ''}</td>`).join('')}</tr>`).join('')}</tbody>
                </table>
                <div class="footer">SmoothSurf Technologies Limited &mdash; Autonomous Global Client Acquisition System</div>
            </body>
            </html>`;
        printWindow.document.write(tableHTML);
        printWindow.document.close();
        printWindow.print();
    };

    const getPageNumbers = () => {
        const pages: (number | string)[] = [];
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
                pages.push(i);
            } else if (pages[pages.length - 1] !== '...') {
                pages.push('...');
            }
        }
        return pages;
    };

