import React, { useState } from 'react';
import { IconFilter, IconX } from '@tabler/icons-react';

interface FilterOption {
    label: string;
    value: string;
}

interface FilterField {
    key: string;
    label: string;
    type: 'select' | 'text' | 'date';
    options?: FilterOption[];
    placeholder?: string;
}

interface FilterBarProps {
    fields: FilterField[];
    onFilter: (filters: Record<string, string>) => void;
    onReset?: () => void;
    className?: string;
}

const FilterBar: React.FC<FilterBarProps> = ({ fields, onFilter, onReset, className }) => {
    const [filters, setFilters] = useState<Record<string, string>>({});
    const [isOpen, setIsOpen] = useState(false);

    const handleChange = (key: string, value: string) => {
        const updated = { ...filters, [key]: value };
        setFilters(updated);
        onFilter(updated);
    };

    const handleReset = () => {
        setFilters({});
        onFilter({});
        onReset?.();
    };

    const activeCount = Object.values(filters).filter(Boolean).length;

    return (
        <div className={className}>
            <div className="flex items-center gap-2">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors"
                    style={{
                        backgroundColor: activeCount > 0 ? 'var(--c-bg-fff7ed)' : 'var(--c-bg-f3f4f6)',
                        color: activeCount > 0 ? '#ea580c' : 'var(--c-text-374151)',
                    }}
                >
                    <IconFilter className="h-4 w-4" />
                    Filters
                    {activeCount > 0 && (
                        <span
                            className="flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold"
                            style={{ backgroundColor: '#ea580c', color: '#ffffff' }}
                        >
                            {activeCount}
                        </span>
                    )}
                </button>
                {activeCount > 0 && (
                    <button
                        onClick={handleReset}
                        className="inline-flex items-center gap-1 text-sm transition-colors"
                        style={{ color: 'var(--c-text-6b7280)' }}
                    >
                        <IconX className="h-3.5 w-3.5" />
                        Clear all
                    </button>
                )}
            </div>

            {isOpen && (
                <div
                    className="mt-3 flex flex-wrap items-end gap-3 rounded-lg p-4"
                    style={{ backgroundColor: 'var(--c-bg-fafafa)', border: '1px solid var(--c-border-e5e7eb)' }}
                >
                    {fields.map((field) => (
                        <div key={field.key} className="min-w-[180px]">
                            <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--c-text-6b7280)' }}>
                                {field.label}
                            </label>
                            {field.type === 'select' ? (
                                <select
                                    value={filters[field.key] || ''}
                                    onChange={(e) => handleChange(field.key, e.target.value)}
                                    className="w-full rounded-lg border px-3 py-1.5 text-sm focus:outline-none"
                                    style={{ backgroundColor: 'var(--c-bg-ffffff)', borderColor: 'var(--c-border-d1d5db)', color: 'var(--c-text-1f2937)' }}
                                >
                                    <option value="">{field.placeholder || 'All'}</option>
                                    {field.options?.map((opt) => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            ) : field.type === 'date' ? (
                                <input
                                    type="date"
                                    value={filters[field.key] || ''}
                                    onChange={(e) => handleChange(field.key, e.target.value)}
                                    className="w-full rounded-lg border px-3 py-1.5 text-sm focus:outline-none"
                                    style={{ backgroundColor: 'var(--c-bg-ffffff)', borderColor: 'var(--c-border-d1d5db)', color: 'var(--c-text-1f2937)' }}
                                />
                            ) : (
                                <input
                                    type="text"
                                    value={filters[field.key] || ''}
                                    onChange={(e) => handleChange(field.key, e.target.value)}
                                    placeholder={field.placeholder}
                                    className="w-full rounded-lg border px-3 py-1.5 text-sm focus:outline-none"
                                    style={{ backgroundColor: 'var(--c-bg-ffffff)', borderColor: 'var(--c-border-d1d5db)', color: 'var(--c-text-1f2937)' }}
                                />
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default FilterBar;
