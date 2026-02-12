import React from 'react';

export function Header() {
    return (
        <header className="glass-card mb-8 animate-fade-in">
            <div className="container mx-auto px-4 py-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center shadow-lg">
                            <svg
                                className="w-7 h-7 text-white"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                                NyayAI
                            </h1>
                            <p className="text-sm text-neutral-600">
                                Legal Document Simplification
                            </p>
                        </div>
                    </div>
                    <div className="hidden md:flex items-center gap-2 text-sm text-neutral-600">
                        <span className="px-3 py-1 bg-primary-50 rounded-full">
                            Powered by AWS AI
                        </span>
                    </div>
                </div>
            </div>
        </header>
    );
}
