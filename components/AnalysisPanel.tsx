import React from 'react';
import { AnalysisResult } from '../types';
import { Eye, MessageSquare, Tag, BrainCircuit } from 'lucide-react';

interface AnalysisPanelProps {
  analysis: AnalysisResult;
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ analysis }) => {
  return (
    <div className="glass-panel rounded-xl p-6 mb-8 border-l-4 border-primary">
      <h3 className="text-xl font-display font-semibold text-text-main mb-4 flex items-center gap-2">
        <BrainCircuit className="text-primary" />
        AI Vision Understanding
      </h3>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
            <div>
                <h4 className="text-sm font-medium text-text-muted mb-1 flex items-center gap-2">
                    <Eye size={14} className="text-secondary" /> Visual Summary
                </h4>
                <p className="text-text-main text-sm leading-relaxed">{analysis.summary}</p>
            </div>
            
            <div>
                <h4 className="text-sm font-medium text-text-muted mb-1 flex items-center gap-2">
                    <MessageSquare size={14} className="text-secondary" /> Detected Dialogue & Text
                </h4>
                <div className="bg-deep-night p-3 rounded-lg text-xs text-text-muted font-mono max-h-32 overflow-y-auto border border-divider">
                    {analysis.transcript || analysis.detected_text || "No text detected."}
                </div>
            </div>
        </div>

        <div className="space-y-4">
             <div>
                <h4 className="text-sm font-medium text-text-muted mb-2">Detected Emotions</h4>
                <div className="flex flex-wrap gap-2">
                    {analysis.emotions.map((emotion, i) => (
                        <span key={i} className="px-2 py-1 bg-primary/20 text-primary-200 rounded text-xs border border-primary/30 text-white">
                            {emotion}
                        </span>
                    ))}
                </div>
             </div>

             <div>
                <h4 className="text-sm font-medium text-text-muted mb-2 flex items-center gap-2">
                    <Tag size={14} className="text-accent" /> SEO Keywords Found
                </h4>
                <div className="flex flex-wrap gap-2">
                    {analysis.searchable_keywords.slice(0, 10).map((kw, i) => (
                        <span key={i} className="px-2 py-1 bg-surface text-secondary rounded text-xs border border-divider">
                            #{kw}
                        </span>
                    ))}
                </div>
             </div>
        </div>
      </div>
    </div>
  );
};