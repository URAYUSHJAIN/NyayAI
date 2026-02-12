import React from 'react';
import { Button } from './Button';

interface ErrorMessageProps {
    message: string;
    onRetry?: () => void;
    onDismiss?: () => void;
}

export function ErrorMessage({
    message,
    onRetry,
    onDismiss,
}: ErrorMessageProps) {
    return (
        <div className="glass-card p-6 border-l-4 border-error animate-slide-up">
            <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                    <svg
                        className="w-6 h-6 text-error"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                </div>
                <div className="flex-1">
                    <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                        Error
                    </h3>
                    <p className="text-neutral-700">{message}</p>
                    <div className="mt-4 flex gap-3">
                        {onRetry && (
                            <Button size="sm" onClick={onRetry}>
                                Try Again
                            </Button>
                        )}
                        {onDismiss && (
                            <Button size="sm" variant="outline" onClick={onDismiss}>
                                Dismiss
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
