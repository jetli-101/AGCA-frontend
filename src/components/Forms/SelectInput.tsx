import React from 'react';
import Select, { StylesConfig, GroupBase } from 'react-select';

interface OptionType {
    value: string;
    label: string;
}

interface SelectInputProps {
    label?: string;
    error?: string;
    required?: boolean;
    options: OptionType[];
    value?: OptionType | OptionType[] | null;
    onChange?: (value: OptionType | OptionType[] | null) => void;
    isMulti?: boolean;
    isSearchable?: boolean;
    isClearable?: boolean;
    isDisabled?: boolean;
    placeholder?: string;
    className?: string;
    id?: string;
}

const customStyles: StylesConfig<OptionType, boolean, GroupBase<OptionType>> = {
    control: (base, state) => ({
        ...base,
        backgroundColor: 'var(--c-bg-ffffff)',
        borderColor: state.isFocused ? '#ea580c' : 'var(--c-border-d1d5db)',
        borderRadius: '0.5rem',
        minHeight: '38px',
        fontSize: '0.875rem',
        boxShadow: state.isFocused ? '0 0 0 3px rgba(234, 88, 12, 0.1)' : 'none',
        '&:hover': { borderColor: '#ea580c' },
    }),
    option: (base, state) => ({
        ...base,
        backgroundColor: state.isSelected ? '#ea580c' : state.isFocused ? 'var(--c-bg-fff7ed)' : 'var(--c-bg-ffffff)',
        color: state.isSelected ? '#ffffff' : 'var(--c-text-1f2937)',
        fontSize: '0.875rem',
        cursor: 'pointer',
        '&:active': { backgroundColor: '#fed7aa' },
    }),
    multiValue: (base) => ({
        ...base,
        backgroundColor: 'var(--c-bg-fff7ed)',
        borderRadius: '0.375rem',
    }),
    multiValueLabel: (base) => ({
        ...base,
        color: '#ea580c',
        fontSize: '0.75rem',
    }),
    multiValueRemove: (base) => ({
        ...base,
        color: '#ea580c',
        '&:hover': { backgroundColor: '#ea580c', color: '#ffffff' },
    }),
    placeholder: (base) => ({ ...base, color: 'var(--c-text-9ca3af)', fontSize: '0.875rem' }),
    singleValue: (base) => ({ ...base, color: 'var(--c-text-1f2937)' }),
    menu: (base) => ({ ...base, borderRadius: '0.5rem', overflow: 'hidden', zIndex: 50 }),
};

const SelectInput: React.FC<SelectInputProps> = ({
    label,
    error,
    required,
    options,
    value,
    onChange,
    isMulti = false,
    isSearchable = true,
    isClearable = false,
    isDisabled = false,
    placeholder = 'Select...',
    className,
    id,
}) => {
    const inputId = id || `select-${label?.toLowerCase().replace(/\s+/g, '-')}`;

    return (
        <div className={className}>
            {label && (
                <label htmlFor={inputId} className="mb-1 block text-sm font-medium" style={{ color: 'var(--c-text-374151)' }}>
                    {label}
                    {required && <span style={{ color: '#ea580c' }}> *</span>}
                </label>
            )}
            <Select
                inputId={inputId}
                options={options}
                value={value}
                onChange={(val) => onChange?.(val as OptionType | OptionType[] | null)}
                isMulti={isMulti}
                isSearchable={isSearchable}
                isClearable={isClearable}
                isDisabled={isDisabled}
                placeholder={placeholder}
                styles={customStyles}
            />
            {error && <p className="mt-1 text-xs" style={{ color: '#ef4444' }}>{error}</p>}
        </div>
    );
};

export default SelectInput;
