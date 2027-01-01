import React from 'react';
import { IconSearch } from '@tabler/icons-react';

interface SearchInputProps {
    value: string;
    onChange: (value: string) => void;
    onSearch?: () => void;
    placeholder?: string;
    className?: string;
}

const SearchInput: React.FC<SearchInputProps> = ({
    value,
    onChange,
    onSearch,
    placeholder = 'Search...',
    className,
}) => {
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') onSearch?.();
    };

    return (
        <div className={`relative flex items-center ${className || ''}`}>
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm transition-colors focus:outline-none"
                style={{
                    backgroundColor: 'var(--c-bg-ffffff)',
                    borderColor: 'var(--c-border-d1d5db)',
                    color: 'var(--c-text-1f2937)',
                }}
                onFocus={(e) => {
                    e.target.style.borderColor = '#ea580c';
                    e.target.style.boxShadow = '0 0 0 3px rgba(234, 88, 12, 0.1)';
                }}
                onBlur={(e) => {
                    e.target.style.borderColor = 'var(--c-border-d1d5db)';
                    e.target.style.boxShadow = 'none';
                }}
            />
            <IconSearch
                className="absolute left-3 h-4 w-4 cursor-pointer"
                style={{ color: 'var(--c-text-9ca3af)' }}
                onClick={onSearch}
            />
        </div>
    );
};

export default SearchInput;
