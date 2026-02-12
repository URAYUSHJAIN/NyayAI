import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    floating?: boolean;
}

export function Card({ children, className = '', floating = false }: CardProps) {
    return (
        <div
            className={`glass-card p-6 ${floating ? 'floating-card' : ''
                } ${className}`}
        >
            {children}
        </div>
    );
}
