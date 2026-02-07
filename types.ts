export interface AnalysisResult {
  summary: string;
  emotions: string[];
  key_moments: string[];
  searchable_keywords: string[];
  audience_fit: string;
  content_category: string;
  transcript: string; // Added to store extracted text
  detected_text: string; // OCR text
}

export interface CaptionVariation {
  id: string;
  label: string;
  headline: string;
  body: string;
  micro_insight: string;
  cta: string;
  hashtags: string[];
}

export interface GenerationResult {
  variations: CaptionVariation[];
  primary_seo_keywords: string[];
  performance_reasons: string[];
}

export interface UserPreferences {
  tone: 'Funny' | 'Emotional' | 'Savage' | 'Wholesome' | 'Motivational';
  captionLength: 'Short' | 'Medium' | 'Long';
  targetAudience: string;
  nicheKeywords: string;
}

export interface HistoryItem {
  id: string;
  date: number;
  fileName: string;
  analysis: AnalysisResult;
  result: GenerationResult;
}
