import React from 'react';

interface TabProps {
    label: string;
    isActive: boolean;
    onClick: () => void;
}

const Tab: React.FC<TabProps> = ({ label, isActive, onClick }) => {
    return (
        <button
            type="button"
            onClick={(e) => {
                e.preventDefault();
                onClick();
            }}
            className="px-4 py-2 text-sm font-medium transition-colors"
            style={{
                color: isActive ? '#ea580c' : 'var(--c-text-6b7280)',
                borderBottom: `2px solid ${isActive ? '#ea580c' : 'transparent'}`,
            }}
        >
            {label}
        </button>
    );
};

export default Tab;
