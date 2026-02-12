import React from 'react';
import { Card } from '../common/Card';

interface UploadProgressProps {
    progress: number;
    status: 'uploading' | 'processing';
}

export function UploadProgress({ progress, status }: UploadProgressProps) {
    const statusMessages = {
        uploading: 'Uploading document...',
        processing: 'Processing with AI...',
    };

    return (
        <Card className="animate-slide-up">
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-neutral-900">
                        {statusMessages[status]}
                    </span>
                    <span className="text-sm font-semibold text-primary-600">
                        {status === 'uploading' ? `${progress}%` : ''}
                    </span>
                </div>

                <div className="relative h-3 bg-neutral-200 rounded-full overflow-hidden">
                    <div
                        className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all duration-300 ease-out"
                        style={{
                            width: status === 'uploading' ? `${progress}%` : '100%',
                        }}
                    >
                        {status === 'processing' && (
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" />
                        )}
                    </div>
                </div>

                {status === 'processing' && (
                    <p className="text-xs text-neutral-600 text-center animate-pulse">
                        Extracting text and generating explanation...
                    </p>
                )}
            </div>
        </Card>
    );
}
