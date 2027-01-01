import React from 'react';
import { IconAlertTriangle, IconX } from '@tabler/icons-react';

interface DeleteModalProps {
    isOpen?: boolean;
    onClose?: () => void;
    onConfirm?: () => void;
    modelName?: string;
    loading?: boolean;
}

const DeleteModal: React.FC<DeleteModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    modelName = 'this',
    loading = false,
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="fixed inset-0 transition-opacity"
                style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
                onClick={onClose}
            />
            <div className="relative z-50 w-full rounded-xl p-6 shadow-xl" style={{ maxWidth: '28rem', backgroundColor: 'var(--c-bg-ffffff)' }}>
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 rounded-full p-1 transition-colors hover:bg-gray-100"
                    style={{ color: 'var(--c-text-9ca3af)' }}
                >
                    <IconX className="h-4 w-4" />
                </button>

                <div className="mb-5 flex justify-center">
                    <div className="rounded-full p-3" style={{ border: '3px solid #ef4444' }}>
                        <IconAlertTriangle className="h-6 w-6" style={{ color: '#ef4444' }} />
                    </div>
                </div>

                <div className="text-center">
                    <h3 className="mb-6 text-lg font-medium" style={{ color: 'var(--c-text-1f2937)' }}>
                        Are you sure you want to remove {modelName}?
                    </h3>
                    <div className="flex justify-center gap-4">
                        <button
                            type="button"
                            onClick={onConfirm}
                            disabled={loading}
                            className="rounded-full px-6 py-2 text-sm font-semibold transition-colors"
                            style={{ backgroundColor: '#ef4444', color: '#ffffff' }}
                        >
                            {loading ? 'Deleting...' : "Yes, I'm sure"}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-full px-6 py-2 text-sm font-semibold transition-colors"
                            style={{ backgroundColor: 'var(--c-bg-ffffff)', color: 'var(--c-text-374151)', border: '1px solid var(--c-border-d1d5db)' }}
                        >
                            No, cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeleteModal;
