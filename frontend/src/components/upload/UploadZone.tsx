import React, { useRef, useState } from 'react';
import { validateFile } from '../../utils/validation';

interface UploadZoneProps {
    onFileSelect: (file: File) => void;
    disabled?: boolean;
}

export function UploadZone({ onFileSelect, disabled = false }: UploadZoneProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        if (!disabled) {
            setIsDragging(true);
        }
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        if (disabled) return;

        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0) {
            handleFile(files[0]);
        }
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleFile(files[0]);
        }
    };

    const handleFile = (file: File) => {
        setError(null);
        const validationError = validateFile(file);

        if (validationError) {
            setError(validationError.message);
            return;
        }

        onFileSelect(file);
    };

    const handleClick = () => {
        if (!disabled) {
            fileInputRef.current?.click();
        }
    };

    return (
        <div className="w-full">
            <div
                onClick={handleClick}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
          relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer
          transition-all duration-300 glass-card
          ${isDragging ? 'border-primary-500 bg-primary-50 scale-105' : 'border-neutral-300'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary-400 hover:bg-primary-50/50'}
        `}
                role="button"
                tabIndex={0}
                aria-label="Upload legal document"
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        handleClick();
                    }
                }}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileInput}
                    className="hidden"
                    disabled={disabled}
                    data-testid="file-input"
                    aria-describedby="file-help"
                />

                <div className="flex flex-col items-center gap-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-full flex items-center justify-center">
                        <svg
                            className="w-10 h-10 text-primary-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                            />
                        </svg>
                    </div>

                    <div>
                        <p className="text-lg font-semibold text-neutral-900 mb-2">
                            {isDragging ? 'Drop your document here' : 'Upload Legal Document'}
                        </p>
                        <p className="text-sm text-neutral-600" id="file-help">
                            Drag and drop or click to browse
                        </p>
                        <p className="text-xs text-neutral-500 mt-2">
                            Supported: PDF, JPEG, PNG • Max size: 10MB
                        </p>
                    </div>
                </div>
            </div>

            {error && (
                <div
                    className="mt-4 p-4 bg-error/10 border border-error/20 rounded-lg text-error text-sm"
                    data-testid="error-message"
                >
                    {error}
                </div>
            )}
        </div>
    );
}
