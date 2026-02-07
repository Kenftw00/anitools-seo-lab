/**
 * Extracts frames from a video file at specific intervals.
 * @param videoFile The video file uploaded by the user.
 * @param numberOfFrames Number of frames to extract (default 5).
 * @returns Array of base64 encoded image strings.
 */
export const extractFramesFromVideo = async (
  videoFile: File,
  numberOfFrames: number = 5
): Promise<string[]> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const frames: string[] = [];
    const url = URL.createObjectURL(videoFile);

    video.src = url;
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous"; // Important for some browser security policies

    video.onloadedmetadata = async () => {
      canvas.width = video.videoWidth / 2; // Scale down for performance/token limits
      canvas.height = video.videoHeight / 2;
      const duration = video.duration;
      const interval = duration / (numberOfFrames + 1);
      
      try {
        for (let i = 1; i <= numberOfFrames; i++) {
          const time = interval * i;
          await seekToTime(video, time);
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            // Get base64 without the prefix for Gemini API usually, 
            // but the Service will handle formatting. returning full data URL here.
            frames.push(canvas.toDataURL('image/jpeg', 0.7)); 
          }
        }
        URL.revokeObjectURL(url);
        resolve(frames);
      } catch (error) {
        URL.revokeObjectURL(url);
        reject(error);
      }
    };

    video.onerror = (e) => {
        URL.revokeObjectURL(url);
        reject(new Error("Error loading video"));
    }
  });
};

const seekToTime = (video: HTMLVideoElement, time: number): Promise<void> => {
  return new Promise((resolve) => {
    const onSeeked = () => {
      video.removeEventListener('seeked', onSeeked);
      resolve();
    };
    video.addEventListener('seeked', onSeeked);
    video.currentTime = time;
  });
};

export const calculateHookScore = (text: string, keywords: string[]): number => {
    let score = 50;
    const lowerText = text.toLowerCase();
    
    // Check for power words
    const powerWords = ['pov', 'wait for it', 'secret', 'stop', 'why', 'how', 'never', 'relatable', 'anime', 'manga', 'ending'];
    powerWords.forEach(word => {
        if (lowerText.includes(word)) score += 5;
    });

    // Check for keyword presence
    keywords.forEach(kw => {
        if (lowerText.includes(kw.toLowerCase())) score += 5;
    });

    // Check for Question
    if (text.includes('?')) {
        score += 10;
    }

    // Check for Emoji
    const emojiRegex = /(\p{Emoji_Presentation}|\p{Extended_Pictographic})/gu;
    if (emojiRegex.test(text)) {
        score += 5;
    }

    // Length check (hooks shouldn't be too long, but not too short)
    const wordCount = text.split(' ').length;
    if (wordCount > 15) score -= 5;
    if (wordCount < 3) score -= 5;

    return Math.min(100, Math.max(0, score));
};