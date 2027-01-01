import React from 'react';
import clsx from 'clsx';

interface DefaultButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
}

const variantStyles: Record<string, React.CSSProperties> = {
    primary: { backgroundColor: '#ea580c', color: '#ffffff', border: '2px solid transparent' },
    secondary: { backgroundColor: 'var(--c-bg-fff7ed)', color: '#ea580c', border: '2px solid transparent' },
    outline: { backgroundColor: 'var(--c-bg-ffffff)', color: '#ea580c', border: '2px solid #ea580c' },
    ghost: { backgroundColor: 'transparent', color: '#ea580c', border: '2px solid transparent' },
    danger: { backgroundColor: '#ef4444', color: '#ffffff', border: '2px solid transparent' },
};

const hoverStyles: Record<string, React.CSSProperties> = {
    primary: { backgroundColor: '#f97316' },
    secondary: { backgroundColor: '#fed7aa' },
    outline: { backgroundColor: 'var(--c-bg-fff7ed)' },
    ghost: { backgroundColor: 'var(--c-bg-fff7ed)' },
    danger: { backgroundColor: '#dc2626' },
};

const sizeClasses: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-2.5 text-base',
};

const DefaultButton = React.forwardRef<HTMLButtonElement, DefaultButtonProps>(
    ({ variant = 'primary', size = 'md', icon, iconPosition = 'left', children, className, disabled, style, ...props }, ref) => {
        const [isHovered, setIsHovered] = React.useState(false);

        const baseStyle = variantStyles[variant] || variantStyles.primary;
        const hover = hoverStyles[variant] || {};

        return (
            <button
                ref={ref}
                type="button"
                className={clsx(
                    'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200',
                    sizeClasses[size],
                    disabled && 'cursor-not-allowed opacity-50',
                    className
                )}
                style={{
                    ...baseStyle,
                    ...(isHovered && !disabled ? hover : {}),
                    ...style,
                }}
                disabled={disabled}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                {...props}
            >
                {icon && iconPosition === 'left' && icon}
                {children && <span>{children}</span>}
                {icon && iconPosition === 'right' && icon}
            </button>
        );
    }
);

DefaultButton.displayName = 'DefaultButton';
export default DefaultButton;
