import React from 'react';
import clsx from 'clsx';
import { IconCircleX } from '@tabler/icons-react';

interface CancelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    text?: string;
    variant?: 'default' | 'subtle';
}

const CancelButton = React.forwardRef<HTMLButtonElement, CancelButtonProps>(
    ({ text = 'Cancel', variant = 'default', className, disabled, ...props }, ref) => {
        return (
            <button
                ref={ref}
                type="button"
                className={clsx(
                    'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200',
                    disabled && 'cursor-not-allowed opacity-50',
                    className
                )}
                style={{
                    backgroundColor: variant === 'default' ? 'var(--c-bg-f3f4f6)' : 'var(--c-bg-ffffff)',
                    color: 'var(--c-text-374151)',
                    border: variant === 'subtle' ? '1px solid var(--c-border-d1d5db)' : '1px solid transparent',
                }}
                disabled={disabled}
                {...props}
            >
                <IconCircleX className="h-4 w-4" />
                <span>{text}</span>
            </button>
        );
    }
);

CancelButton.displayName = 'CancelButton';
export default CancelButton;
