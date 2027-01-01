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
                    p { font-size: 12px; color: var(--c-text-6b7280); margin-bottom: 16px; }
                    table { width: 100%; border-collapse: collapse; }
                    th { background: var(--c-bg-fff7ed); color: #ea580c; padding: 8px 12px; text-align: left; font-size: 12px; font-weight: 600; border-bottom: 2px solid #fed7aa; }
                    td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; color: var(--c-text-374151); }
                    tr:nth-child(even) td { background: var(--c-bg-fafafa); }
                    .footer { margin-top: 20px; font-size: 11px; color: var(--c-text-9ca3af); text-align: center; }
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

    return (
        <div className="relative rounded-xl" style={{ backgroundColor: 'var(--c-bg-ffffff)', border: '1px solid var(--c-border-e5e7eb)' }}>
            {loading && data.length > 0 && (
                <div className="absolute inset-0 z-30 flex items-center justify-center rounded-xl bg-white/60">
                    <IconLoader2 className="h-12 w-12 animate-spin text-orange-500" />
                </div>
            )}
            {/* Toolbar */}
            <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between" style={{ borderBottom: '1px solid var(--c-border-e5e7eb)' }}>
                <div className="flex items-center gap-3">
                    {title && <h3 className="text-base font-semibold" style={{ color: 'var(--c-text-1f2937)' }}>{title}</h3>}
                    <span className="rounded-full px-2.5 py-0.5 text-xs font-medium" style={{ backgroundColor: 'var(--c-bg-fff7ed)', color: '#ea580c' }}>
                        {sorted.length} records
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    {searchable && (
                        <div className="relative">
                            <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--c-text-9ca3af)' }} />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                                placeholder="Search..."
                                className="rounded-lg border py-1.5 pl-9 pr-3 text-sm focus:outline-none"
                                style={{ backgroundColor: 'var(--c-bg-ffffff)', borderColor: 'var(--c-border-d1d5db)', color: 'var(--c-text-1f2937)', width: '200px' }}
                                onFocus={(e) => { e.target.style.borderColor = '#ea580c'; e.target.style.boxShadow = '0 0 0 3px rgba(234,88,12,0.1)'; }}
                                onBlur={(e) => { e.target.style.borderColor = 'var(--c-border-d1d5db)'; e.target.style.boxShadow = 'none'; }}
                            />
                        </div>
                    )}
                    {printable && (
                        <button onClick={handlePrint} className="rounded-lg p-2 transition-colors hover:bg-gray-100" title="Print" style={{ color: 'var(--c-text-6b7280)' }}>
                            <IconPrinter className="h-4 w-4" />
                        </button>
                    )}
                    {exportable && (
                        <>
                            <button onClick={exportCSV} className="rounded-lg p-2 transition-colors hover:bg-gray-100" title="Export CSV" style={{ color: 'var(--c-text-6b7280)' }}>
                                <IconFileTypeCsv className="h-4 w-4" />
                            </button>
                            <button onClick={exportJSON} className="rounded-lg p-2 transition-colors hover:bg-gray-100" title="Export JSON" style={{ color: 'var(--c-text-6b7280)' }}>
                                <IconFileSpreadsheet className="h-4 w-4" />
                            </button>
                        </>
                    )}
                    {onRefresh && (
                        <button onClick={onRefresh} className="rounded-lg p-2 transition-colors hover:bg-gray-50" title="Refresh" style={{ color: 'var(--c-text-6b7280)' }}>
                            <IconRefresh className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table ref={tableRef} className="w-full text-sm" style={{ color: 'var(--c-text-374151)' }}>
                    <thead>
                        <tr style={{ backgroundColor: 'var(--c-bg-fafafa)', borderBottom: '1px solid var(--c-border-e5e7eb)' }}>
                            {columns.map((col) => (
                                <th
                                    key={col.accessor}
                                    className={`whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider ${col.sortable !== false && sortable ? 'cursor-pointer select-none' : ''} ${col.className || ''}`}
                                    style={{ color: 'var(--c-text-6b7280)', width: col.width }}
                                    onClick={() => col.sortable !== false && sortable && handleSort(col.accessor)}
                                >
                                    <span className="inline-flex items-center gap-1">
                                        {col.title}
                                        {col.sortable !== false && sortable && (
                                            sortKey === col.accessor ? (
                                                sortDir === 'asc' ? <IconChevronUp className="h-3 w-3" /> : <IconChevronDown className="h-3 w-3" />
                                            ) : (
                                                <IconSelector className="h-3 w-3" style={{ color: '#d1d5db' }} />
                                            )
                                        )}
                                    </span>
                                </th>
                            ))}
                            {actions && <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--c-text-6b7280)', width: '60px' }}>Actions</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={columns.length + (actions ? 1 : 0)} className="py-12 text-center" style={{ color: 'var(--c-text-9ca3af)' }}>
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-t-transparent" style={{ borderColor: '#ea580c', borderTopColor: 'transparent' }} />
                                        Loading...
                                    </div>
                                </td>
                            </tr>
                        ) : paged.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length + (actions ? 1 : 0)} className="py-12 text-center" style={{ color: 'var(--c-text-9ca3af)' }}>
                                    {emptyMessage}
                                </td>
                            </tr>
                        ) : (
                            paged.map((row, idx) => (
                                <tr
                                    key={getNestedValue(row, idAccessor) ?? idx}
                                    className="cursor-pointer transition-colors"
                                    style={{ borderBottom: '1px solid var(--c-border-f3f4f6)' }}
                                    onClick={() => onRowClick?.(row)}
                                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--c-bg-fafafa)'; }}
                                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = ''; }}
                                >
                                    {columns.map((col) => (
                                        <td key={col.accessor} className={`whitespace-nowrap px-4 py-3 ${col.className || ''}`}>
                                            {col.render ? col.render(row, (currentPage - 1) * rowsPerPage + idx) : getNestedValue(row, col.accessor)}
                                        </td>
                                    ))}
                                    {actions && (
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-block">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); openActionMenu(String(getNestedValue(row, idAccessor) ?? idx), e.currentTarget); }}
                                                    className="rounded-lg p-1 transition-colors hover:bg-gray-100"
                                                    style={{ color: 'var(--c-text-6b7280)' }}
                                                >
                                                    <IconDotsVertical className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Action Dropdown (fixed position, outside overflow container) */}
            {openAction !== null && dropdownPos && actions && (
                <>
                    <div className="fixed inset-0 z-40" onClick={closeActionMenu} />
                    <div
                        className="fixed z-50 min-w-[140px] rounded-lg py-1 shadow-lg"
                        style={{ top: dropdownPos.top, left: dropdownPos.left, backgroundColor: 'var(--c-bg-ffffff)', border: '1px solid var(--c-border-e5e7eb)' }}
                    >
                        {paged.map((row, idx) => {
                            const rowKey = String(getNestedValue(row, idAccessor) ?? idx);
                            if (rowKey !== openAction) return null;
                            return <React.Fragment key={rowKey}>{actions(row)}</React.Fragment>;
                        })}
                    </div>
                </>
            )}

            {/* Pagination */}
            {paginate && totalPages > 1 && (
                <div className="flex items-center justify-between px-5 py-3" style={{ borderTop: '1px solid var(--c-border-e5e7eb)' }}>
                    <span className="text-xs" style={{ color: 'var(--c-text-9ca3af)' }}>
                        Showing {(currentPage - 1) * rowsPerPage + 1}–{Math.min(currentPage * rowsPerPage, sorted.length)} of {sorted.length}
                    </span>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="flex h-7 w-7 items-center justify-center rounded-full transition-colors disabled:opacity-40"
                            style={{ color: 'var(--c-text-374151)' }}
                        >
                            <IconChevronLeft className="h-4 w-4" />
                        </button>
                        {getPageNumbers().map((page, i) =>
                            page === '...' ? (
                                <span key={`e${i}`} className="px-1 text-xs" style={{ color: 'var(--c-text-9ca3af)' }}>...</span>
                            ) : (
                                <button
                                    key={page}
                                    onClick={() => setCurrentPage(page as number)}
                                    className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-colors"
                                    style={{
                                        backgroundColor: currentPage === page ? '#ea580c' : 'transparent',
                                        color: currentPage === page ? '#ffffff' : 'var(--c-text-374151)',
                                    }}
                                >
                                    {page}
                                </button>
                            )
                        )}
                        <button
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="flex h-7 w-7 items-center justify-center rounded-full transition-colors disabled:opacity-40"
                            style={{ color: 'var(--c-text-374151)' }}
                        >
                            <IconChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
