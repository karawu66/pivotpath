// ── Shared types across the PivotPath application ──────────────────────────

export interface Keyword {
  word: string
  /** 0–1 relevance score based on frequency + context weighting */
  score: number
  /** Category the keyword belongs to */
  category: 'hard_skill' | 'soft_skill' | 'tool' | 'methodology' | 'domain'
}

export interface BulletTranslation {
  original: string
  pivoted: string
  /** Brief explanation of the transferable skill mapping applied */
  reasoning: string
  /** Keywords from JD that this bullet now targets */
  targetedKeywords: string[]
}

export interface PivotResult {
  atsScore: number          // 0–100
  atsBreakdown: {
    keywordMatch: number    // % of top keywords now present
    formatting: number      // structural quality score
    relevance: number       // overall role alignment
  }
  keywords: Keyword[]       // top 10 JD keywords
  bullets: BulletTranslation[]
  summary: string           // 1-2 sentence executive summary of the pivot
  warnings: string[]        // any honesty/ethics flags
}

export interface PivotRequest {
  resumeText: string
  jobDescription: string
}

// ── API response shape ───────────────────────────────────────────────────────
export type PivotApiResponse =
  | { success: true;  result: PivotResult }
  | { success: false; error: string }
