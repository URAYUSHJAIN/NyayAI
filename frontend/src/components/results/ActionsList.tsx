import React from 'react';
import { Card } from '../common/Card';
import { Action } from '../../types/document';
import { getPriorityColor } from '../../utils/formatting';

interface ActionsListProps {
    actions: Action[];
}

export function ActionsList({ actions }: ActionsListProps) {
    if (actions.length === 0) {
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
                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                            />
                        </svg>
                    </div>
                    <p className="text-neutral-600">No action items identified in this document</p>
                </div>
            </Card>
        );
    }

    return (
        <Card floating className="animate-slide-up">
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-lg flex items-center justify-center">
                        <svg
                            className="w-6 h-6 text-primary-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                            />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-neutral-900">
                            Action Items
                        </h3>
                        <p className="text-sm text-neutral-600">
                            {actions.length} action{actions.length !== 1 ? 's' : ''} required
                        </p>
                    </div>
                </div>

                <div className="space-y-2">
                    {actions.map((action, index) => (
                        <div
                            key={action.id}
                            className="flex items-start gap-3 p-4 rounded-xl border border-neutral-200 hover:border-primary-300 hover:bg-primary-50/30 transition-all duration-300"
                        >
                            <div className="flex-shrink-0 w-6 h-6 rounded-full border-2 border-primary-500 flex items-center justify-center mt-0.5">
                                <span className="text-xs font-semibold text-primary-600">
                                    {index + 1}
                                </span>
                            </div>
                            <div className="flex-1">
                                <p className="text-neutral-900 leading-relaxed">
                                    {action.description}
                                </p>
                            </div>
                            <span
                                className={`flex-shrink-0 px-2 py-1 rounded-full text-xs font-semibold ${getPriorityColor(
                                    action.priority
                                )} ${action.priority === 'high'
                                        ? 'bg-error/10'
                                        : action.priority === 'medium'
                                            ? 'bg-warning/10'
                                            : 'bg-neutral-100'
                                    }`}
                            >
                                {action.priority}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </Card>
    );
}
