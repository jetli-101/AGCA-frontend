import React, { useEffect } from 'react';
import { IconX } from '@tabler/icons-react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    maxWidth?: string;
    showClose?: boolean;
}

const Modal: React.FC<ModalProps> = ({
    isOpen,
    onClose,
    title,
    children,
    maxWidth = '32rem',
    showClose = true,
}) => {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) document.addEventListener('keydown', handleEsc);
        return () => document.removeEventListener('keydown', handleEsc);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="fixed inset-0 transition-opacity"
                style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
                onClick={onClose}
            />
            <div
                className="relative z-50 flex w-full flex-col rounded-xl shadow-xl"
                style={{ maxWidth, maxHeight: 'calc(100vh - 4rem)', backgroundColor: 'var(--c-bg-ffffff)' }}
            >
                {(title || showClose) && (
                    <div
                        className="flex shrink-0 items-center justify-between px-6 py-4"
                        style={{ borderBottom: '1px solid var(--c-border-e5e7eb)' }}
                    >
                        {title && (
                            <h3 className="text-lg font-semibold" style={{ color: 'var(--c-text-1f2937)' }}>
                                {title}
                            </h3>
                        )}
                        {showClose && (
                            <button
                                onClick={onClose}
                                className="rounded-full p-1 transition-colors hover:bg-gray-100"
                                style={{ color: 'var(--c-text-6b7280)' }}
                            >
                                <IconX className="h-5 w-5" />
                            </button>
                        )}
                    </div>
                )}
                <div className="overflow-y-auto px-6 py-4">{children}</div>
            </div>
        </div>
    );
};

export default Modal;
