import React from 'react';

const stats = [
    {
        value: '500M+',
        label: 'Hindi Speakers Reached',
        icon: '🌐',
    },
    {
        value: '< 60s',
        label: 'Average Processing Time',
        icon: '⚡',
    },
    {
        value: '100%',
        label: 'Free to Use',
        icon: '💯',
    },
    {
        value: '7',
        label: 'AWS AI Services',
        icon: '☁️',
    },
];

export function Stats() {
    return (
        <div className="py-16 bg-gradient-to-br from-primary-600 to-secondary-600 text-white">
            <div className="max-w-7xl mx-auto px-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                    {stats.map((stat, index) => (
                        <div
                            key={index}
                            className="text-center animate-slide-up"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <div className="text-5xl mb-2">{stat.icon}</div>
                            <div className="text-4xl font-bold mb-2">{stat.value}</div>
                            <div className="text-primary-100">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
