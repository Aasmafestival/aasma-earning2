import React from 'react';
import { Button, Card } from '../../components/ui/Shared';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const TermsConditions: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { settings } = useApp();

  return (
    <div className="min-h-screen bg-black text-white p-4 pt-8 pb-24">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6 sticky top-0 bg-black/90 backdrop-blur-md py-4 z-10 border-b border-zinc-800">
        <button onClick={onBack} className="p-2 rounded-full bg-zinc-900 hover:bg-zinc-800 transition-colors">
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-emerald-500">Terms & Conditions</h1>
          <p className="text-xs text-zinc-400">Rules of Usage</p>
        </div>
      </div>

      <div className="space-y-6 max-w-3xl mx-auto">
        <Card className="p-6 bg-zinc-900 border-zinc-800">
             <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap text-zinc-300">
                 {settings.termsConditionsContent}
             </div>
        </Card>

        <div className="text-center text-xs text-zinc-600 mt-8 pb-8">
            These terms are subject to change without prior notice.
            <br />
            {settings.appName} &copy; 2024.
        </div>
      </div>
    </div>
  );
};