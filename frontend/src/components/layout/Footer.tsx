import React from 'react';
import { LEGAL_DISCLAIMER } from '../../utils/constants';

export function Footer() {
    return (
        <footer className="mt-12 py-8 border-t border-neutral-200">
            <div className="container mx-auto px-4">
                <div className="glass-card p-6 mb-6">
                    <h3 className="text-sm font-semibold text-neutral-900 mb-2">
                        Legal Disclaimer
                    </h3>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                        {LEGAL_DISCLAIMER}
                    </p>
                </div>
                <div className="text-center text-sm text-neutral-600">
                    <p>
                        Built for AWS 10,000 AIdeas Competition (Social Impact Category)
                    </p>
                    <p className="mt-2">
                        © 2026 NyayAI. Made with ❤️ for accessible legal information.
                    </p>
                </div>
            </div>
        </footer>
    );
}
