import React from 'react';
import clsx from 'clsx';
import { IconSend, IconLoader2 } from '@tabler/icons-react';

interface SubmitButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    text?: string;
    loadingText?: string;
    loading?: boolean;
    icon?: React.ReactNode;
}

const SubmitButton = React.forwardRef<HTMLButtonElement, SubmitButtonProps>(
    ({ text = 'Submit', loadingText = 'Submitting...', loading = false, icon, className, disabled, ...props }, ref) => {
        const [isHovered, setIsHovered] = React.useState(false);

        return (
            <button
                ref={ref}
                type="submit"
                className={clsx(
                    'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-all duration-200',
                    (disabled || loading) && 'cursor-not-allowed opacity-60',
                    className
                )}
                style={{
                    backgroundColor: isHovered && !disabled && !loading ? '#f97316' : '#ea580c',
                    color: '#ffffff',
                }}
                disabled={disabled || loading}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                {...props}
            >
                {loading ? (
                    <>
                        <IconLoader2 className="h-4 w-4 animate-spin" />
                        <span>{loadingText}</span>
                    </>
                ) : (
                    <>
                        {icon || <IconSend className="h-4 w-4" />}
                        <span>{text}</span>
                    </>
                )}
            </button>
        );
    }
);

SubmitButton.displayName = 'SubmitButton';
export default SubmitButton;
