import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Explanation } from '../../types/document';

interface ExplanationCardProps {
    explanation: Explanation;
    language: 'en' | 'hi';
}

export function ExplanationCard({ explanation, language }: ExplanationCardProps) {
    const [expandedSections, setExpandedSections] = useState<Set<number>>(
        new Set([0])
    );

    const toggleSection = (index: number) => {
        const newExpanded = new Set(expandedSections);
        if (newExpanded.has(index)) {
            newExpanded.delete(index);
        } else {
            newExpanded.add(index);
        }
        setExpandedSections(newExpanded);
    };

    return (
        <Card floating className="animate-slide-up">
            <div className="space-y-6">
                <div>
                    <h2 className="text-2xl font-bold text-neutral-900 mb-2">
                        Document Explanation
                    </h2>
                    <div className="h-1 w-20 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full" />
                </div>

                {/* Summary */}
                <div className="p-4 bg-primary-50 rounded-xl border border-primary-100">
                    <h3 className="text-sm font-semibold text-primary-900 mb-2">
                        Summary
                    </h3>
                    <p className="text-neutral-700 leading-relaxed">
                        {explanation.summary}
                    </p>
                </div>

                {/* Sections */}
                <div className="space-y-3">
                    {explanation.sections.map((section, index) => (
                        <div
                            key={index}
                            className="border border-neutral-200 rounded-xl overflow-hidden transition-all duration-300 hover:border-primary-300"
                        >
                            <button
                                onClick={() => toggleSection(index)}
                                className="w-full px-6 py-4 flex items-center justify-between bg-neutral-50 hover:bg-neutral-100 transition-colors"
                            >
                                <h3 className="text-lg font-semibold text-neutral-900">
                                    {section.title}
                                </h3>
                                <svg
                                    className={`w-5 h-5 text-neutral-600 transition-transform duration-300 ${expandedSections.has(index) ? 'rotate-180' : ''
                                        }`}
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>
                            </button>

                            {expandedSections.has(index) && (
                                <div className="px-6 py-4 bg-white animate-fade-in">
                                    <p className="text-neutral-700 leading-relaxed whitespace-pre-wrap">
                                        {section.content}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </Card>
    );
}
