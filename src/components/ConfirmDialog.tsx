import React from 'react';
import { IconAlertCircle } from '@tabler/icons-react';

interface ConfirmDialogProps {
    open: boolean;
    title?: string;
    message: string | React.ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    destructive?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    loading?: boolean;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    open,
    title = 'Confirm Action',
    message,
    confirmLabel = 'Continue',
    cancelLabel = 'Cancel',
    destructive = false,
    onConfirm,
    onCancel,
    loading = false,
}) => {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="fixed inset-0 transition-opacity"
                style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
                onClick={onCancel}
            />
            <div
                className="relative z-50 w-full rounded-xl shadow-xl"
                style={{ maxWidth: '24rem', backgroundColor: 'var(--c-bg-ffffff)', border: '1px solid var(--c-border-e5e7eb)' }}
            >
                <div className="px-5 pt-5">
                    <div className="flex items-center gap-2">
                        <IconAlertCircle
                            className="h-5 w-5"
                            style={{ color: destructive ? '#ef4444' : '#ea580c' }}
                        />
                        <h3 className="text-base font-semibold" style={{ color: 'var(--c-text-1f2937)' }}>{title}</h3>
                    </div>
                </div>
                <div className="px-5 pb-4 pt-3 text-sm" style={{ color: 'var(--c-text-374151)' }}>
                    {message}
                </div>
                <div
                    className="flex items-center justify-end gap-3 px-5 py-4"
                    style={{ borderTop: '1px solid var(--c-border-e5e7eb)' }}
                >
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="rounded-full px-4 py-2 text-sm font-medium transition-colors"
                        style={{ backgroundColor: 'var(--c-bg-ffffff)', color: 'var(--c-text-374151)', border: '1px solid var(--c-border-d1d5db)' }}
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className="rounded-full px-4 py-2 text-sm font-semibold transition-colors"
                        style={{
                            backgroundColor: destructive ? '#ef4444' : '#ea580c',
                            color: '#ffffff',
                            opacity: loading ? 0.7 : 1,
                        }}
                    >
                        {loading ? 'Please wait...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;
