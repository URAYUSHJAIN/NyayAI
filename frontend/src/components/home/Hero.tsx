import React from 'react';

export function Hero() {
    return (
        <div className="relative overflow-hidden">
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-secondary-50 opacity-50" />

            {/* Animated background shapes */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse-slow" />
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse-slow" style={{ animationDelay: '2s' }} />
            </div>

            <div className="relative max-w-7xl mx-auto px-4 py-16 sm:py-24">
                <div className="text-center">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full border border-primary-200 mb-8 animate-fade-in">
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary-500"></span>
                        </span>
                        <span className="text-sm font-medium text-neutral-700">
                            Powered by AWS AI Services
                        </span>
                    </div>

                    {/* Main heading */}
                    <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 animate-slide-up">
                        <span className="bg-gradient-to-r from-primary-600 via-secondary-600 to-primary-600 bg-clip-text text-transparent">
                            Understand Legal Documents
                        </span>
                        <br />
                        <span className="text-neutral-900">in Plain Language</span>
                    </h1>

                    {/* Subtitle */}
                    <p className="text-xl sm:text-2xl text-neutral-600 mb-8 max-w-3xl mx-auto animate-slide-up" style={{ animationDelay: '0.1s' }}>
                        Upload any legal document and get instant AI-powered explanations in{' '}
                        <span className="font-semibold text-primary-600">English</span> or{' '}
                        <span className="font-semibold text-secondary-600">हिंदी</span>
                    </p>

                    {/* Features list */}
                    <div className="flex flex-wrap justify-center gap-4 mb-12 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                        {[
                            { icon: '📄', text: 'PDF & Images' },
                            { icon: '🤖', text: 'AI Powered' },
                            { icon: '🌐', text: 'Hindi Translation' },
                            { icon: '🔊', text: 'Audio Support' },
                        ].map((feature, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-2 px-4 py-2 glass-card"
                            >
                                <span className="text-2xl">{feature.icon}</span>
                                <span className="text-sm font-medium text-neutral-700">
                                    {feature.text}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* CTA Button */}
                    <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
                        <a
                            href="#upload"
                            className="inline-flex items-center gap-2 gradient-button text-lg px-8 py-4"
                        >
                            <svg
                                className="w-6 h-6"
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
                            Get Started Free
                        </a>
                    </div>

                    {/* Trust indicators */}
                    <p className="text-sm text-neutral-500 mt-8">
                        ✓ Free to use • ✓ No signup required • ✓ Secure & Private
                    </p>
                </div>
            </div>
        </div>
    );
}
