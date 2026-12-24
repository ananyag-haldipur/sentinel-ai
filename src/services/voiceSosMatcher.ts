// Multilingual Voice SOS & Contextual Distress Confidence Engine
// Extensible registry supporting English, Kannada, Hindi, Tamil, Telugu, Malayalam, Marathi, and Bengali
// (both native scripts and romanized/accented transcriptions).

export interface LanguageConfig {
  code: string;
  name: string;
  bcp47: string;
  scriptRegex?: RegExp;
  nativePhrases: string[];
  romanizedPhrases: string[];
  phoneticVariants: string[];
  fuzzyTargets: string[];
}

export const LANGUAGE_REGISTRY: LanguageConfig[] = [
  {
    code: 'en',
    name: 'English',
    bcp47: 'en-IN',
    nativePhrases: ['help me', 'please help', 'save me', 'save us', 'emergency', 'call police'],
    romanizedPhrases: ['help'],
    phoneticVariants: ['say me', 'same me', 'shave me', 'help please'],
    fuzzyTargets: ['save me', 'help me', 'emergency', 'call police'],
  },
  {
    code: 'kn',
    name: 'Kannada',
    bcp47: 'kn-IN',
    scriptRegex: /[\u0C80-\u0CFF]/,
    nativePhrases: ['ಕಾಪಾಡಿ', 'ಸಹಾಯ ಮಾಡಿ', 'ನನ್ನನ್ನು ಉಳಿಸಿ'],
    romanizedPhrases: [
      'kaapaadi',
      'kapadi',
      'sahaya maadi',
      'sahaya madi',
      'nannannu ulisi',
      'nannanu ulisi',
    ],
    phoneticVariants: ['kabadi', 'kabaadi', 'copadi', 'kapade', 'sahay madi', 'ulisi'],
    fuzzyTargets: ['kaapaadi', 'kapadi', 'sahaya maadi', 'nannannu ulisi'],
  },
  {
    code: 'hi',
    name: 'Hindi',
    bcp47: 'hi-IN',
    scriptRegex: /[\u0900-\u097F]/,
    nativePhrases: ['बचाओ', 'मुझे बचाओ', 'मेरी मदद करो'],
    romanizedPhrases: ['bachao', 'mujhe bachao', 'meri madad karo', 'madad karo', 'bacha lo'],
    phoneticVariants: ['bachaao', 'bachau', 'bachav', 'bachalo', 'batao', 'bacho', 'madat karo'],
    fuzzyTargets: ['bachao', 'mujhe bachao', 'meri madad karo'],
  },
  {
    code: 'ta',
    name: 'Tamil',
    bcp47: 'ta-IN',
    scriptRegex: /[\u0B80-\u0BFF]/,
    nativePhrases: ['காப்பாத்துங்க', 'உதவி'],
    romanizedPhrases: ['kaapathunga', 'kapathunga', 'kaapaathunga'],
    phoneticVariants: ['kapathu', 'kaapathu', 'kapathinga'],
    fuzzyTargets: ['kaapathunga', 'kapathunga'],
  },
  {
    code: 'te',
    name: 'Telugu',
    bcp47: 'te-IN',
    scriptRegex: /[\u0C00-\u0C7F]/,
    nativePhrases: ['కాపాడండి', 'సహాయం'],
    romanizedPhrases: ['kaapaadandi', 'kapadandi', 'kaapadandi'],
    phoneticVariants: ['kapadandi', 'kapadindi', 'kaapadu'],
    fuzzyTargets: ['kaapaadandi', 'kapadandi'],
  },
  {
    code: 'ml',
    name: 'Malayalam',
    bcp47: 'ml-IN',
    scriptRegex: /[\u0D00-\u0D7F]/,
    nativePhrases: ['രക്ഷിക്കൂ', 'സഹായിക്കൂ'],
    romanizedPhrases: ['rakshikku', 'rakshikkuka', 'sahaayikku'],
    phoneticVariants: ['rakshiku', 'rakshichu', 'rakshikoo'],
    fuzzyTargets: ['rakshikku'],
  },
  {
    code: 'mr',
    name: 'Marathi',
    bcp47: 'mr-IN',
    scriptRegex: /[\u0900-\u097F]/,
    nativePhrases: ['वाचवा', 'मला वाचवा', 'मदत करा'],
    romanizedPhrases: ['vachva', 'wachva', 'mala vachva', 'madat kara'],
    phoneticVariants: ['vachava', 'wachava', 'bachva', 'vachwa'],
    fuzzyTargets: ['vachva', 'mala vachva', 'madat kara'],
  },
  {
    code: 'bn',
    name: 'Bengali',
    bcp47: 'bn-IN',
    scriptRegex: /[\u0980-\u09FF]/,
    nativePhrases: ['বাঁচাও', 'আমাকে বাঁচাও', 'সাহায্য করুন'],
    romanizedPhrases: ['bachao', 'banchao', 'amake bachao'],
    phoneticVariants: ['banchau', 'bachaao'],
    fuzzyTargets: ['banchao', 'amake bachao'],
  },
];

// Benign / non-emergency phrases that reduce false positives
const FALSE_ALARM_CONTEXT_PATTERN =
  /\b(just testing|testing mic|false alarm|no help needed|don't need help|do not need help|not an emergency|no emergency|desktop|bus stop|nonstop|helpful)\b/i;

export interface DistressContextInput {
  transcript: string;
  asrConfidence?: number;
  isFinal?: boolean;
  audioRms?: number;
  motionJerk?: number;
  currentRiskLevel?: 'LOW' | 'MODERATE' | 'HIGH';
  hourOfDay?: number;
  inActiveSession?: boolean;
}

export interface DistressMatchResult {
  matched: boolean;
  phrase: string | null;
  languageCode: string;
  languageName: string;
  matchType: 'native' | 'romanized' | 'phonetic' | 'fuzzy' | 'none';
  confidenceScore: number; // 0.0 - 1.0
  shouldTriggerSos: boolean;
  reason: string;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[n];
}

export function detectTranscriptLanguage(transcript: string): LanguageConfig {
  for (const lang of LANGUAGE_REGISTRY) {
    if (lang.scriptRegex && lang.scriptRegex.test(transcript)) {
      return lang;
    }
  }
  return LANGUAGE_REGISTRY[0]; // default English
}

function findBestKeywordMatch(transcript: string): {
  phrase: string;
  lang: LanguageConfig;
  matchType: 'native' | 'romanized' | 'phonetic' | 'fuzzy';
  baseScore: number;
} | null {
  const lower = transcript.trim().toLowerCase();
  if (!lower) return null;

  // 1. Native script phrases (highest precision)
  for (const lang of LANGUAGE_REGISTRY) {
    for (const phrase of lang.nativePhrases) {
      if (lower.includes(phrase.toLowerCase())) {
        return { phrase, lang, matchType: 'native', baseScore: 0.72 };
      }
    }
  }

  // 2. Exact romanized phrases (word-boundary matched)
  for (const lang of LANGUAGE_REGISTRY) {
    for (const phrase of lang.romanizedPhrases) {
      const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${escaped}\\b`, 'i');
      if (re.test(lower)) {
        const isSingleHelp = phrase === 'help';
        return {
          phrase,
          lang,
          matchType: 'romanized',
          baseScore: isSingleHelp ? 0.56 : 0.68,
        };
      }
    }
  }

  // 3. Phonetic / common ASR mishearing variants
  for (const lang of LANGUAGE_REGISTRY) {
    for (const variant of lang.phoneticVariants) {
      const escaped = variant.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${escaped}\\b`, 'i');
      if (re.test(lower)) {
        return { phrase: variant, lang, matchType: 'phonetic', baseScore: 0.58 };
      }
    }
  }

  // 4. Fuzzy Levenshtein matching on Latin words and 2-3 word windows
  const words = lower.replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
  for (const lang of LANGUAGE_REGISTRY) {
    for (const target of lang.fuzzyTargets) {
      const targetWords = target.split(' ');
      const windowSize = targetWords.length;

      for (let i = 0; i <= words.length - windowSize; i++) {
        const candidate = words.slice(i, i + windowSize).join(' ');
        if (candidate.length < 4) continue;
        const maxDist = target.length >= 9 ? 2 : target.length >= 6 ? 2 : 1;
        if (
          Math.abs(candidate.length - target.length) <= maxDist &&
          levenshtein(candidate, target) <= maxDist
        ) {
          return { phrase: target, lang, matchType: 'fuzzy', baseScore: 0.56 };
        }
      }
    }
  }

  return null;
}

export function scoreDistressContext(input: DistressContextInput): DistressMatchResult {
  const transcript = (input.transcript || '').trim();
  const detectedLang = detectTranscriptLanguage(transcript);

  if (!transcript) {
    return {
      matched: false,
      phrase: null,
      languageCode: detectedLang.code,
      languageName: detectedLang.name,
      matchType: 'none',
      confidenceScore: 0,
      shouldTriggerSos: false,
      reason: 'Empty transcript',
    };
  }

  const hit = findBestKeywordMatch(transcript);
  if (!hit) {
    return {
      matched: false,
      phrase: null,
      languageCode: detectedLang.code,
      languageName: detectedLang.name,
      matchType: 'none',
      confidenceScore: 0,
      shouldTriggerSos: false,
      reason: 'No emergency keyword matched',
    };
  }

  let score = hit.baseScore;
  const asrConf = typeof input.asrConfidence === 'number' ? input.asrConfidence : 0.85;

  // Penalize low-confidence noisy interim single-word matches
  if (input.isFinal === false && hit.phrase === 'help' && asrConf > 0 && asrConf < 0.6) {
    score -= 0.25;
  } else if (asrConf > 0 && asrConf < 0.4) {
    score -= 0.15;
  } else if (asrConf >= 0.8) {
    score += 0.08;
  }

  // Contextual risk boosters
  if ((input.audioRms ?? 0) >= 45) score += 0.12;
  if ((input.motionJerk ?? 0) >= 8) score += 0.08;
  if (input.currentRiskLevel === 'HIGH') score += 0.1;
  if (input.currentRiskLevel === 'MODERATE') score += 0.05;
  if (input.inActiveSession) score += 0.04;
  if (typeof input.hourOfDay === 'number' && (input.hourOfDay >= 22 || input.hourOfDay <= 5)) {
    score += 0.06;
  }

  // False-alarm suppression for benign conversational context
  if (FALSE_ALARM_CONTEXT_PATTERN.test(transcript)) {
    score -= 0.45;
  }

  const clampedScore = Number(Math.max(0, Math.min(1, score)).toFixed(2));
  const shouldTriggerSos = clampedScore >= 0.55;

  return {
    matched: true,
    phrase: hit.phrase,
    languageCode: hit.lang.code,
    languageName: hit.lang.name,
    matchType: hit.matchType,
    confidenceScore: clampedScore,
    shouldTriggerSos,
    reason: shouldTriggerSos
      ? `Matched ${hit.lang.name} phrase "${hit.phrase}" (${hit.matchType}, confidence ${clampedScore})`
      : `Suppressed low-confidence/benign match "${hit.phrase}" (score ${clampedScore})`,
  };
}

// Backward-compatible helper
export function matchDistressTranscript(rawTranscript: string): string | null {
  const res = scoreDistressContext({ transcript: rawTranscript, isFinal: true });
  return res.shouldTriggerSos ? res.phrase : null;
}
