import React, { useState } from 'react';
import { IconCheck } from '@tabler/icons-react';

interface CheckBoxInputProps {
    label?: string;
    checked?: boolean;
    onChange?: (checked: boolean) => void;
    error?: string;
    disabled?: boolean;
    id?: string;
    className?: string;
}

const CheckBoxInput: React.FC<CheckBoxInputProps> = ({
    label,
    checked = false,
    onChange,
    error,
    disabled = false,
    id,
    className,
}) => {
    const [isChecked, setIsChecked] = useState(checked);
    const inputId = id || `checkbox-${label?.toLowerCase().replace(/\s+/g, '-')}`;

    const handleToggle = () => {
        if (disabled) return;
        const newVal = !isChecked;
        setIsChecked(newVal);
        onChange?.(newVal);
    };

    React.useEffect(() => {
        setIsChecked(checked);
    }, [checked]);

    return (
        <div className={className}>
            <label htmlFor={inputId} className="flex cursor-pointer items-center gap-2">
                <input
                    type="checkbox"
                    id={inputId}
                    checked={isChecked}
                    onChange={handleToggle}
                    disabled={disabled}
                    className="sr-only"
                />
                <div
                    className="flex h-5 w-5 items-center justify-center rounded border transition-colors"
                    style={{
                        backgroundColor: isChecked ? '#ea580c' : 'var(--c-bg-ffffff)',
                        borderColor: isChecked ? '#ea580c' : error ? '#ef4444' : 'var(--c-border-d1d5db)',
                        opacity: disabled ? 0.5 : 1,
                    }}
                >
                    {isChecked && <IconCheck className="h-3.5 w-3.5" style={{ color: '#ffffff' }} />}
                </div>
                {label && (
                    <span className="text-sm" style={{ color: disabled ? 'var(--c-text-9ca3af)' : 'var(--c-text-374151)' }}>
                        {label}
                    </span>
                )}
            </label>
            {error && <p className="mt-1 text-xs" style={{ color: '#ef4444' }}>{error}</p>}
        </div>
    );
};

export default CheckBoxInput;
