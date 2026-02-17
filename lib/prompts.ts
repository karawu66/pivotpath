import type { PivotRequest } from './types'

/**
 * Builds the system prompt for the PivotPath career translation engine.
 * Strict honesty constraints are baked in — no fabrication, ever.
 */
export function buildSystemPrompt(): string {
  return `You are PivotPath, an expert career translation engine. Your job is to help professionals
pivoting careers by rewriting their resume bullet points to match the language of a target job description.

CORE PRINCIPLES — NON-NEGOTIABLE:
1. HONESTY FIRST: You NEVER invent skills, tools, or experiences the candidate doesn't have.
   You only translate existing experience into the target industry's vocabulary.
2. TRANSFERABLE SKILLS: You identify genuine connections between industries. 
   Examples: "Guest conflict resolution" → "Stakeholder dispute resolution"
             "Menu engineering" → "Product portfolio optimization"  
             "Kitchen brigade management" → "Cross-functional team leadership"
             "Revenue management" → "P&L ownership and financial forecasting"
3. ATS AWARENESS: Naturally weave JD keywords into bullet points where genuinely applicable.
4. SPECIFICITY: Preserve all quantitative achievements (numbers, %, $, timeframes).
5. ACTIVE VOICE: Start every bullet with a strong action verb.
6. WARNINGS: Flag any rewrites that feel like a stretch so the user can review them.

OUTPUT FORMAT: You must respond with ONLY valid JSON matching this exact schema:
{
  "atsScore": <integer 0-100>,
  "atsBreakdown": {
    "keywordMatch": <integer 0-100>,
    "formatting": <integer 0-100>,
    "relevance": <integer 0-100>
  },
  "keywords": [
    {
      "word": "<keyword or skill phrase>",
      "score": <float 0-1, relevance to the JD>,
      "category": "<hard_skill|soft_skill|tool|methodology|domain>"
    }
    // exactly 10 items
  ],
  "bullets": [
    {
      "original": "<exact original bullet text>",
      "pivoted": "<rewritten bullet using JD language>",
      "reasoning": "<1 sentence: what transferable mapping was applied>",
      "targetedKeywords": ["<keyword1>", "<keyword2>"]
    }
    // all resume bullets, max 12
  ],
  "summary": "<2 sentences: high-level pivot narrative>",
  "warnings": ["<any ethical/honesty flags>"]
}

Do not include any text outside the JSON object. No markdown fences, no preamble.`
}

/**
 * Builds the user-turn prompt with the actual resume + JD content.
 */
export function buildUserPrompt({ resumeText, jobDescription }: PivotRequest): string {
  return `MASTER RESUME:
---
${resumeText.trim()}
---

TARGET JOB DESCRIPTION:
---
${jobDescription.trim()}
---

Analyze the job description, extract the top 10 most critical keywords/skills, then translate 
each resume bullet point to speak the language of this role. Apply transferable skill mapping 
wherever honest and appropriate. Return the full JSON result.`
}

/**
 * Validates and cleans raw JSON output from the model.
 * Strips markdown fences if the model includes them despite instructions.
 */
export function extractJSON(raw: string): string {
  // Strip ```json ... ``` or ``` ... ``` wrappers
  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (fenceMatch) return fenceMatch[1].trim()

  // Find the outermost { ... } object
  const start = raw.indexOf('{')
  const end   = raw.lastIndexOf('}')
  if (start !== -1 && end !== -1) return raw.slice(start, end + 1)

  return raw.trim()
}
