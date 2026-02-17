import { NextRequest, NextResponse } from 'next/server'
import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { generateText } from 'ai'
import { extractPdfText, fileToBuffer } from '@/lib/pdf'
import { buildSystemPrompt, buildUserPrompt, extractJSON } from '@/lib/prompts'
import type { PivotResult, PivotApiResponse } from '@/lib/types'

// ── Runtime config ───────────────────────────────────────────────────────────
// Use Node.js runtime (not Edge) because pdf-parse needs Node APIs
export const runtime = 'nodejs'
export const maxDuration = 60 // seconds — Gemini can take a moment on long resumes

// ── Gemini client ────────────────────────────────────────────────────────────
const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? '',
})

// ── POST /api/pivot ──────────────────────────────────────────────────────────
export async function POST(req: NextRequest): Promise<NextResponse<PivotApiResponse>> {
  try {
    // 1. Parse multipart form data
    const formData = await req.formData()
    const resumeFile = formData.get('resume') as File | null
    const jobDescription = formData.get('jobDescription') as string | null

    // 2. Validate inputs
    if (!resumeFile || resumeFile.type !== 'application/pdf') {
      return NextResponse.json(
        { success: false, error: 'Please upload a valid PDF resume.' },
        { status: 400 }
      )
    }

    if (!jobDescription || jobDescription.trim().length < 50) {
      return NextResponse.json(
        { success: false, error: 'Job description is too short. Please paste the full JD.' },
        { status: 400 }
      )
    }

    // 3. Extract text from PDF
    let resumeText: string
    try {
      const buffer = await fileToBuffer(resumeFile)
      resumeText = await extractPdfText(buffer)
    } catch (err) {
      console.error('[pdf-parse error]', err)
      return NextResponse.json(
        { success: false, error: 'Could not read your PDF. Please ensure it contains selectable text (not a scanned image).' },
        { status: 422 }
      )
    }

    if (resumeText.length < 100) {
      return NextResponse.json(
        { success: false, error: 'Your PDF appears to be a scanned image. Please use a text-based PDF.' },
        { status: 422 }
      )
    }

    // 4. Call Gemini
    const { text: rawOutput } = await generateText({
      model: google('gemini-1.5-flash'),   // Fast + capable; upgrade to gemini-1.5-pro for complex cases
      system: buildSystemPrompt(),
      prompt: buildUserPrompt({ resumeText, jobDescription: jobDescription.trim() }),
      temperature: 0.3,   // Low temperature = consistent, factual output
      maxTokens: 4096,
    })

    // 5. Parse the JSON response
    let result: PivotResult
    try {
      const cleanJSON = extractJSON(rawOutput)
      result = JSON.parse(cleanJSON) as PivotResult
    } catch (err) {
      console.error('[JSON parse error]', err)
      console.error('[Raw Gemini output]', rawOutput.slice(0, 500))
      return NextResponse.json(
        { success: false, error: 'AI returned an unexpected response format. Please try again.' },
        { status: 500 }
      )
    }

    // 6. Validate the parsed result has expected shape
    if (
      typeof result.atsScore !== 'number' ||
      !Array.isArray(result.keywords) ||
      !Array.isArray(result.bullets)
    ) {
      return NextResponse.json(
        { success: false, error: 'AI response was incomplete. Please try again.' },
        { status: 500 }
      )
    }

    // 7. Clamp ATS score to 0-100 just in case
    result.atsScore = Math.min(100, Math.max(0, Math.round(result.atsScore)))

    return NextResponse.json({ success: true, result })

  } catch (err: unknown) {
    console.error('[/api/pivot error]', err)

    // Handle Gemini API key errors gracefully
    const message = err instanceof Error ? err.message : 'Unknown error'
    if (message.includes('API key') || message.includes('401')) {
      return NextResponse.json(
        { success: false, error: 'Invalid or missing Gemini API key. Please check your .env.local file.' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Something went wrong. Please try again in a moment.' },
      { status: 500 }
    )
  }
}
