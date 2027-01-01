import React from 'react';
import clsx from 'clsx';
import { IconX } from '@tabler/icons-react';

interface CloseButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
    sm: { padding: '0.25rem', icon: 'h-3 w-3' },
    md: { padding: '0.5rem', icon: 'h-4 w-4' },
    lg: { padding: '0.75rem', icon: 'h-5 w-5' },
};

const CloseButton = React.forwardRef<HTMLButtonElement, CloseButtonProps>(
    ({ className, size = 'md', ...props }, ref) => {
        return (
            <button
                ref={ref}
                type="button"
                className={clsx(
                    'rounded-full transition-colors duration-200 hover:bg-gray-200',
                    className
                )}
                style={{ padding: sizeMap[size].padding, color: 'var(--c-text-6b7280)' }}
                aria-label="Close"
                {...props}
            >
                <IconX className={sizeMap[size].icon} />
            </button>
        );
    }
);

CloseButton.displayName = 'CloseButton';
export { CloseButton };
export default CloseButton;
