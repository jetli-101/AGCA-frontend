import React from 'react';
import Flatpickr from 'react-flatpickr';
import 'flatpickr/dist/flatpickr.css';
import { IconCalendar } from '@tabler/icons-react';

interface DateInputProps {
    label?: string;
    error?: string;
    required?: boolean;
    value?: string | Date;
    onChange?: (date: Date[], dateStr: string) => void;
    placeholder?: string;
    enableTime?: boolean;
    minDate?: string | Date;
    maxDate?: string | Date;
    dateFormat?: string;
    className?: string;
    id?: string;
    disabled?: boolean;
}

const DateInput: React.FC<DateInputProps> = ({
    label,
    error,
    required,
    value,
    onChange,
    placeholder = 'Select date...',
    enableTime = false,
    minDate,
    maxDate,
    dateFormat,
    className,
    id,
    disabled = false,
}) => {
    const inputId = id || `date-${label?.toLowerCase().replace(/\s+/g, '-')}`;
    const format = dateFormat || (enableTime ? 'Y-m-d H:i' : 'Y-m-d');

    return (
        <div className={className}>
            {label && (
                <label htmlFor={inputId} className="mb-1 block text-sm font-medium" style={{ color: 'var(--c-text-374151)' }}>
                    {label}
                    {required && <span style={{ color: '#ea580c' }}> *</span>}
                </label>
            )}
            <div className="relative">
                <Flatpickr
                    value={value}
                    onChange={(dates: Date[], dateStr: string) => onChange?.(dates, dateStr)}
                    options={{
                        dateFormat: format,
                        enableTime,
                        minDate,
                        maxDate,
                        disableMobile: true,
                    }}
                    placeholder={placeholder}
                    disabled={disabled}
                    className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm transition-colors focus:outline-none"
                    style={{
                        backgroundColor: 'var(--c-bg-ffffff)',
                        borderColor: error ? '#ef4444' : 'var(--c-border-d1d5db)',
                        color: 'var(--c-text-1f2937)',
                    }}
                />
                <IconCalendar
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                    style={{ color: 'var(--c-text-9ca3af)' }}
                />
            </div>
            {error && <p className="mt-1 text-xs" style={{ color: '#ef4444' }}>{error}</p>}
        </div>
    );
};

export default DateInput;
