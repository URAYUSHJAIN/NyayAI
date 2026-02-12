import React from 'react';

interface LoadingSpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    message?: string;
}

export function LoadingSpinner({ size = 'md', message }: LoadingSpinnerProps) {
    const sizeStyles = {
        sm: 'w-6 h-6',
        md: 'w-12 h-12',
        lg: 'w-16 h-16',
    };

    return (
        <div className="flex flex-col items-center justify-center gap-4">
            <div
                className={`${sizeStyles[size]} border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin`}
            />
            {message && (
                <p className="text-neutral-600 text-sm animate-pulse">{message}</p>
            )}
        </div>
    );
}
