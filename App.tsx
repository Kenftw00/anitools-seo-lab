import React, { useState, useEffect } from 'react';
import { Sparkles, History, Github } from 'lucide-react';
import { InputSection } from './components/InputSection';
import { AnalysisPanel } from './components/AnalysisPanel';
import { ResultsSection } from './components/ResultsSection';
import { AnalysisResult, GenerationResult, UserPreferences, HistoryItem } from './types';
import { extractFramesFromVideo } from './utils/videoUtils';
import { analyzeReel, generateCaptions } from './services/geminiService';

export default function App() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResult | null>(null);
  const [currentResult, setCurrentResult] = useState<GenerationResult | null>(null);
  const [lastPrefs, setLastPrefs] = useState<UserPreferences | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('reelLabHistory');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  const saveToHistory = (analysis: AnalysisResult, result: GenerationResult, fileName: string) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      date: Date.now(),
      fileName,
      analysis,
      result
    };
    const newHistory = [newItem, ...history].slice(0, 10);
    setHistory(newHistory);
    localStorage.setItem('reelLabHistory', JSON.stringify(newHistory));
  };

  const handleAnalyze = async (file: File | null, manualTranscript: string, prefs: UserPreferences) => {
    setIsAnalyzing(true);
    setError(null);
    setCurrentAnalysis(null);
    setCurrentResult(null);
    setLastPrefs(prefs);

    try {
      let frames: string[] = [];
      let fileName = "Manual Input";

      if (file) {
        fileName = file.name;
        frames = await extractFramesFromVideo(file, 5);
      } else {
        // Link-only flow handling
      }
      
      const analysis = await analyzeReel(frames, manualTranscript);
      setCurrentAnalysis(analysis);

      // Step 2: Generate
      const result = await generateCaptions(analysis, prefs);
      setCurrentResult(result);

      saveToHistory(analysis, result, fileName);

    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRegenerate = async () => {
    if (!currentAnalysis || !lastPrefs) return;
    setIsAnalyzing(true);
    try {
      const result = await generateCaptions(currentAnalysis, lastPrefs);
      setCurrentResult(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const loadFromHistory = (item: HistoryItem) => {
    setCurrentAnalysis(item.analysis);
    setCurrentResult(item.result);
    setShowHistory(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-deep-night text-text-main font-sans selection:bg-primary/30">
      {/* Navbar */}
      <nav className="border-b border-divider bg-deep-night/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">AniTools <span className="text-secondary">SEO Lab</span></span>
          </div>
          
          <div className="flex items-center gap-4">
             <button 
                onClick={() => setShowHistory(!showHistory)}
                className="p-2 text-text-muted hover:text-text-main transition-colors relative"
             >
                <History size={20} />
                {history.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-secondary rounded-full"></span>}
             </button>
             <a href="#" className="p-2 text-text-muted hover:text-text-main transition-colors">
                <Github size={20} />
             </a>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12 space-y-4">
            <h1 className="text-4xl md:text-5xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-text-main via-secondary to-primary">
                Viral Anime Captions in Seconds
            </h1>
            <p className="text-text-muted text-lg max-w-2xl mx-auto">
                Upload your reel or paste a link. We use Gemini Vision AI to analyze the scene, detect emotions, and write 
                growth-focused, SEO-optimized captions.
            </p>
        </div>

        {error && (
            <div className="mb-8 p-4 bg-error/10 border border-error/20 text-error/90 rounded-xl text-center">
                {error}
            </div>
        )}

        <InputSection onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />

        {currentAnalysis && <AnalysisPanel analysis={currentAnalysis} />}

        {currentResult && <ResultsSection result={currentResult} onRegenerate={handleRegenerate} />}
      </main>

      {/* History Slide-over */}
      {showHistory && (
        <div className="fixed inset-0 z-[60] flex justify-end">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowHistory(false)}></div>
            <div className="relative w-full max-w-md bg-surface h-full border-l border-divider p-6 overflow-y-auto shadow-2xl">
                <h3 className="font-display font-bold text-xl mb-6 text-text-main">Generation History</h3>
                <div className="space-y-4">
                    {history.length === 0 ? (
                        <p className="text-text-muted text-center py-10">No history yet.</p>
                    ) : (
                        history.map(item => (
                            <div 
                                key={item.id} 
                                onClick={() => loadFromHistory(item)}
                                className="p-4 rounded-lg bg-deep-night/50 border border-divider hover:border-primary/50 hover:bg-deep-night cursor-pointer transition-all"
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <span className="font-semibold text-text-main truncate max-w-[200px]">{item.fileName}</span>
                                    <span className="text-xs text-text-muted">{new Date(item.date).toLocaleDateString()}</span>
                                </div>
                                <p className="text-xs text-text-muted line-clamp-2">{item.analysis.summary}</p>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  );
}