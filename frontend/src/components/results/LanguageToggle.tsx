import React from 'react';

interface LanguageToggleProps {
    language: 'en' | 'hi';
    onToggle: () => void;
    disabled?: boolean;
}

export function LanguageToggle({
    language,
    onToggle,
    disabled = false,
}: LanguageToggleProps) {
    return (
        <button
            onClick={onToggle}
            disabled={disabled}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-primary-200 hover:border-primary-400 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label={`Switch to ${language === 'en' ? 'Hindi' : 'English'}`}
        >
            <svg
                className="w-5 h-5 text-primary-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
                />
            </svg>
            <span className="font-medium text-neutral-900">
                {language === 'en' ? 'English' : 'हिंदी'}
            </span>
            <div className="flex items-center gap-1 ml-2">
                <span className="text-xs text-neutral-500">Switch to</span>
                <span className="text-xs font-semibold text-primary-600">
                    {language === 'en' ? 'हिंदी' : 'English'}
                </span>
            </div>
        </button>
    );
}
