import React from 'react';

interface TextAreaInputProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    required?: boolean;
    wrapperClassName?: string;
}

const TextAreaInput = React.forwardRef<HTMLTextAreaElement, TextAreaInputProps>(
    ({ label, error, required, wrapperClassName, className, id, rows = 4, ...props }, ref) => {
        const inputId = id || `textarea-${label?.toLowerCase().replace(/\s+/g, '-')}`;

        return (
            <div className={wrapperClassName}>
                {label && (
                    <label htmlFor={inputId} className="mb-1 block text-sm font-medium" style={{ color: 'var(--c-text-374151)' }}>
                        {label}
                        {required && <span style={{ color: '#ea580c' }}> *</span>}
                    </label>
                )}
                <textarea
                    ref={ref}
                    id={inputId}
                    rows={rows}
                    className={`w-full rounded-lg border px-3 py-2 text-sm transition-colors focus:outline-none ${className || ''}`}
                    style={{
                        backgroundColor: 'var(--c-bg-ffffff)',
                        borderColor: error ? '#ef4444' : 'var(--c-border-d1d5db)',
                        color: 'var(--c-text-1f2937)',
                    }}
                    onFocus={(e) => {
                        if (!error) {
                            e.target.style.borderColor = '#ea580c';
                            e.target.style.boxShadow = '0 0 0 3px rgba(234, 88, 12, 0.1)';
                        }
                        props.onFocus?.(e);
                    }}
                    onBlur={(e) => {
                        e.target.style.borderColor = error ? '#ef4444' : 'var(--c-border-d1d5db)';
                        e.target.style.boxShadow = 'none';
                        props.onBlur?.(e);
                    }}
                    {...props}
                />
                {error && <p className="mt-1 text-xs" style={{ color: '#ef4444' }}>{error}</p>}
            </div>
        );
    }
);

TextAreaInput.displayName = 'TextAreaInput';
export default TextAreaInput;
