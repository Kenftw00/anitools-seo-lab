import React, { useState, useRef } from 'react';
import { Upload, Link as LinkIcon, Film, AlertCircle } from 'lucide-react';
import { Button } from './ui/Button';
import { UserPreferences } from '../types';

interface InputSectionProps {
  onAnalyze: (file: File | null, transcript: string, prefs: UserPreferences) => void;
  isAnalyzing: boolean;
}

export const InputSection: React.FC<InputSectionProps> = ({ onAnalyze, isAnalyzing }) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'link'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [link, setLink] = useState('');
  const [manualTranscript, setManualTranscript] = useState('');
  const [prefs, setPrefs] = useState<UserPreferences>({
    tone: 'Funny',
    captionLength: 'Medium',
    targetAudience: 'Anime fans, Gen Z, Weebs',
    nicheKeywords: 'anime relatable, otaku, meme'
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (activeTab === 'upload' && !file) return;
    if (activeTab === 'link' && !manualTranscript) return; // Fallback required for link

    onAnalyze(activeTab === 'upload' ? file : null, manualTranscript, prefs);
  };

  return (
    <div className="glass-panel rounded-xl p-6 mb-8 animate-fade-in-up">
      <div className="flex gap-4 mb-6 border-b border-divider pb-4">
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            activeTab === 'upload' ? 'bg-primary/20 text-secondary' : 'text-text-muted hover:text-text-main'
          }`}
        >
          <Upload size={18} />
          Upload Video
        </button>
        <button
          onClick={() => setActiveTab('link')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            activeTab === 'link' ? 'bg-primary/20 text-secondary' : 'text-text-muted hover:text-text-main'
          }`}
        >
          <LinkIcon size={18} />
          IG Link
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column: Media Input */}
        <div className="space-y-4">
          {activeTab === 'upload' ? (
            <div 
              className="border-2 border-dashed border-divider rounded-xl p-8 flex flex-col items-center justify-center text-center hover:border-secondary transition-colors cursor-pointer bg-surface"
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/quicktime"
                className="hidden"
                onChange={handleFileChange}
              />
              {file ? (
                <div className="text-secondary">
                  <Film size={48} className="mx-auto mb-4" />
                  <p className="font-semibold">{file.name}</p>
                  <p className="text-sm text-text-muted mt-2">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  <p className="text-xs text-text-muted mt-2">Click to replace</p>
                </div>
              ) : (
                <div className="text-text-muted">
                  <Upload size={48} className="mx-auto mb-4" />
                  <p className="font-semibold text-text-main">Drop video file here</p>
                  <p className="text-sm mt-2">MP4 or MOV</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-text-muted mb-2">Instagram Reel Link</label>
                <input
                  type="text"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://www.instagram.com/reel/..."
                  className="w-full bg-surface border border-divider rounded-lg p-3 text-text-main focus:ring-2 focus:ring-secondary outline-none"
                />
              </div>
              <div className="bg-warning/10 border border-warning/20 rounded-lg p-4 flex gap-3">
                 <AlertCircle className="text-warning shrink-0" size={20} />
                 <p className="text-sm text-warning/90">
                   Note: Direct link scraping is restricted by Instagram. Please paste the transcript or description below for the AI to analyze alongside the link metadata.
                 </p>
              </div>
              <div>
                <label className="block text-sm text-text-muted mb-2">Transcript / Context (Required for Link)</label>
                <textarea
                  value={manualTranscript}
                  onChange={(e) => setManualTranscript(e.target.value)}
                  placeholder="Paste audio transcript or description of what happens..."
                  className="w-full h-32 bg-surface border border-divider rounded-lg p-3 text-text-main focus:ring-2 focus:ring-secondary outline-none resize-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Preferences */}
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-medium text-text-muted mb-1">Tone</label>
                    <select
                        value={prefs.tone}
                        onChange={(e) => setPrefs({...prefs, tone: e.target.value as any})}
                        className="w-full bg-surface border border-divider rounded-lg p-2 text-text-main focus:ring-2 focus:ring-secondary outline-none"
                    >
                        <option value="Funny">Funny</option>
                        <option value="Emotional">Emotional</option>
                        <option value="Savage">Savage</option>
                        <option value="Wholesome">Wholesome</option>
                        <option value="Motivational">Motivational</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-medium text-text-muted mb-1">Length</label>
                    <select
                        value={prefs.captionLength}
                        onChange={(e) => setPrefs({...prefs, captionLength: e.target.value as any})}
                        className="w-full bg-surface border border-divider rounded-lg p-2 text-text-main focus:ring-2 focus:ring-secondary outline-none"
                    >
                        <option value="Short">Short (1-2 lines)</option>
                        <option value="Medium">Medium</option>
                        <option value="Long">Long (Storytelling)</option>
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-xs font-medium text-text-muted mb-1">Target Audience</label>
                <input
                    type="text"
                    value={prefs.targetAudience}
                    onChange={(e) => setPrefs({...prefs, targetAudience: e.target.value})}
                    className="w-full bg-surface border border-divider rounded-lg p-2 text-text-main focus:ring-2 focus:ring-secondary outline-none"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-text-muted mb-1">Niche Keywords</label>
                <input
                    type="text"
                    value={prefs.nicheKeywords}
                    onChange={(e) => setPrefs({...prefs, nicheKeywords: e.target.value})}
                    className="w-full bg-surface border border-divider rounded-lg p-2 text-text-main focus:ring-2 focus:ring-secondary outline-none"
                />
            </div>
             
             {/* Transcript Input for Video Upload Mode (Optional but recommended) */}
             {activeTab === 'upload' && (
                <div>
                    <label className="block text-xs font-medium text-text-muted mb-1">
                        Transcript / Context (Optional)
                        <span className="ml-2 text-text-muted/60 font-normal">Helps if audio is unclear</span>
                    </label>
                    <textarea
                        value={manualTranscript}
                        onChange={(e) => setManualTranscript(e.target.value)}
                        placeholder="E.g. Character A says 'I will never give up'..."
                        className="w-full h-20 bg-surface border border-divider rounded-lg p-2 text-text-main focus:ring-2 focus:ring-secondary outline-none text-sm"
                    />
                </div>
             )}

            <div className="pt-4">
                <Button 
                    className="w-full" 
                    size="lg" 
                    onClick={handleSubmit} 
                    isLoading={isAnalyzing}
                    disabled={activeTab === 'link' && !manualTranscript}
                >
                    Analyze & Generate
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
};