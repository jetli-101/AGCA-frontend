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

