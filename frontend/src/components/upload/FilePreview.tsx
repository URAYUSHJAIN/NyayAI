import React from 'react';
import { formatFileSize } from '../../utils/validation';
import { Card } from '../common/Card';

interface FilePreviewProps {
    file: File;
    onRemove: () => void;
}

export function FilePreview({ file, onRemove }: FilePreviewProps) {
    const getFileIcon = () => {
        if (file.type === 'application/pdf') {
            return (
                <svg
                    className="w-8 h-8 text-error"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                >
                    <path d="M4 18h12V6h-4V2H4v16zm-2 1V0h12l4 4v16H2v-1z" />
                </svg>
            );
        }
        return (
            <svg
                className="w-8 h-8 text-primary-600"
                fill="currentColor"
                viewBox="0 0 20 20"
            >
                <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" />
            </svg>
        );
    };

    return (
        <Card className="animate-slide-up" data-testid="file-preview">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex-shrink-0">{getFileIcon()}</div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-neutral-900 truncate">
                            {file.name}
                        </p>
                        <p className="text-xs text-neutral-600">
                            {formatFileSize(file.size)} • {file.type.split('/')[1].toUpperCase()}
                        </p>
                    </div>
                </div>
                <button
                    onClick={onRemove}
                    className="flex-shrink-0 p-2 text-neutral-400 hover:text-error transition-colors rounded-lg hover:bg-error/10"
                    aria-label="Remove file"
                >
                    <svg
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                        />
                    </svg>
                </button>
            </div>
        </Card>
    );
}
