import React from 'react';
import { Card } from '../common/Card';
import { Deadline } from '../../types/document';
import { formatDate, getDaysUntilDeadline, getUrgencyColor } from '../../utils/formatting';

interface DeadlinesListProps {
    deadlines: Deadline[];
}

export function DeadlinesList({ deadlines }: DeadlinesListProps) {
    if (deadlines.length === 0) {
        return (
            <Card className="animate-slide-up">
                <div className="text-center py-8">
                    <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg
                            className="w-8 h-8 text-neutral-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                        </svg>
                    </div>
                    <p className="text-neutral-600">No deadlines identified in this document</p>
                </div>
            </Card>
        );
    }

    // Sort by date
    const sortedDeadlines = [...deadlines].sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    return (
        <Card floating className="animate-slide-up">
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-error/20 to-warning/20 rounded-lg flex items-center justify-center">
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
                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-neutral-900">
                            Important Deadlines
                        </h3>
                        <p className="text-sm text-neutral-600">
                            {deadlines.length} deadline{deadlines.length !== 1 ? 's' : ''} found
                        </p>
                    </div>
                </div>

                <div className="space-y-3">
                    {sortedDeadlines.map((deadline) => {
                        const daysUntil = getDaysUntilDeadline(deadline.date);
                        const isPast = daysUntil < 0;

                        return (
                            <div
                                key={deadline.id}
                                className={`p-4 rounded-xl border-2 transition-all duration-300 ${deadline.urgency === 'high'
                                        ? 'border-error/30 bg-error/5'
                                        : deadline.urgency === 'medium'
                                            ? 'border-warning/30 bg-warning/5'
                                            : 'border-success/30 bg-success/5'
                                    }`}
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1">
                                        <p className="font-medium text-neutral-900 mb-1">
                                            {deadline.description}
                                        </p>
                                        <p className="text-sm text-neutral-600">
                                            {formatDate(deadline.date)}
                                        </p>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-semibold ${getUrgencyColor(
                                                deadline.urgency
                                            )} ${deadline.urgency === 'high'
                                                    ? 'bg-error/10'
                                                    : deadline.urgency === 'medium'
                                                        ? 'bg-warning/10'
                                                        : 'bg-success/10'
                                                }`}
                                        >
                                            {deadline.urgency.toUpperCase()}
                                        </span>
                                        {!isPast && (
                                            <span className="text-xs text-neutral-500">
                                                {daysUntil === 0
                                                    ? 'Today'
                                                    : daysUntil === 1
                                                        ? 'Tomorrow'
                                                        : `${daysUntil} days`}
                                            </span>
                                        )}
                                        {isPast && (
                                            <span className="text-xs text-error">Overdue</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </Card>
    );
}
