import React, { useState } from 'react';
import { GenerationResult, CaptionVariation } from '../types';
import { Copy, RefreshCw, CheckCheck, TrendingUp, Hash } from 'lucide-react';
import { Button } from './ui/Button';
import { calculateHookScore } from '../utils/videoUtils';

interface ResultsSectionProps {
  result: GenerationResult;
  onRegenerate: () => void;
}

const CaptionCard: React.FC<{ variation: CaptionVariation, seoKeywords: string[] }> = ({ variation, seoKeywords }) => {
  const [copied, setCopied] = useState(false);
  const hookScore = calculateHookScore(variation.headline, seoKeywords);

  const fullText = `${variation.headline}\n\n${variation.body}\n\n${variation.micro_insight}\n\n${variation.cta}\n\n.\n.\n${variation.hashtags.join(' ')}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-surface border border-divider rounded-xl overflow-hidden hover:border-primary/50 transition-all flex flex-col shadow-lg group">
      <div className="p-4 border-b border-divider bg-deep-night/30 flex justify-between items-center">
        <span className="font-display font-bold text-secondary">{variation.label || variation.id}</span>
        <div className="flex items-center gap-2">
             <span className={`text-xs px-2 py-0.5 rounded-full border ${hookScore > 80 ? 'border-success text-success bg-success/10' : 'border-warning text-warning bg-warning/10'}`}>
                Hook Score: {hookScore}/100
             </span>
        </div>
      </div>
      
      <div className="p-5 flex-grow space-y-4 font-sans leading-relaxed">
        {/* Headline */}
        <p className="font-bold text-text-main text-lg">{variation.headline}</p>
        
        {/* Body Paragraph 1 */}
        <p className="text-text-muted whitespace-pre-wrap text-sm">{variation.body}</p>
        
        {/* Body Paragraph 2 (Micro Insight) - Styled to flow but stand out slightly */}
        <div className="text-sm text-text-main border-l-2 border-accent pl-3 py-1 bg-deep-night/20 rounded-r">
            {variation.micro_insight}
        </div>

        {/* CTA */}
        <p className="text-sm font-semibold text-secondary pt-2">{variation.cta}</p>

        {/* Hashtags */}
        <div className="text-xs text-text-muted/70 font-mono pt-2 border-t border-divider">
            {variation.hashtags.slice(0, 3).join(' ')} <span className="text-text-muted/50">...</span>
        </div>
      </div>

      <div className="p-4 bg-deep-night/50 border-t border-divider mt-auto">
        <Button 
            variant={copied ? "secondary" : "primary"} 
            className="w-full" 
            onClick={handleCopy}
        >
            {copied ? (
                <>
                  <CheckCheck size={18} className="mr-2" /> Copied!
                </>
            ) : (
                <>
                  <Copy size={18} className="mr-2" /> Copy Caption
                </>
            )}
        </Button>
      </div>
    </div>
  );
};

export const ResultsSection: React.FC<ResultsSectionProps> = ({ result, onRegenerate }) => {
  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-end">
            <div>
                <h2 className="text-2xl font-display font-bold text-text-main mb-2">Generated Captions</h2>
                <p className="text-text-muted text-sm">Optimized for high engagement and save rates.</p>
            </div>
            <Button variant="ghost" size="sm" onClick={onRegenerate}>
                <RefreshCw size={16} className="mr-2" /> Regenerate
            </Button>
        </div>

        {/* Keyword Density Indicator */}
        <div className="bg-surface border border-divider rounded-lg p-3 flex flex-wrap items-center gap-3">
             <div className="flex items-center gap-2 text-text-muted text-sm font-semibold">
                <Hash size={16} className="text-secondary" />
                <span>Keyword Focus:</span>
             </div>
             <div className="flex flex-wrap gap-2">
                 {result.primary_seo_keywords.slice(0, 5).map((kw, i) => (
                    <span key={i} className="px-2 py-0.5 bg-deep-night border border-divider rounded text-xs text-text-main font-mono">
                        {kw}
                    </span>
                 ))}
             </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {result.variations.map((variation, idx) => (
            <CaptionCard 
                key={idx} 
                variation={{...variation, id: `Option ${String.fromCharCode(65 + idx)}`}} 
                seoKeywords={result.primary_seo_keywords}
            />
        ))}
      </div>

      <div className="glass-panel p-6 rounded-xl">
         <h3 className="text-lg font-semibold text-text-main mb-4 flex items-center gap-2">
            <TrendingUp className="text-success" /> Why these will perform
         </h3>
         <ul className="grid md:grid-cols-3 gap-4">
            {result.performance_reasons.map((reason, i) => (
                <li key={i} className="flex gap-3 text-sm text-text-muted">
                    <span className="text-primary font-bold">•</span>
                    {reason}
                </li>
            ))}
         </ul>
      </div>
    </div>
  );
};