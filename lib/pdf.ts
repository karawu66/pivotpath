/**
 * Server-side PDF text extraction using pdf-parse.
 * This module must only be imported in Server Components or API routes.
 */

/**
 * Extracts plain text from a PDF buffer.
 * Returns cleaned, normalized text suitable for LLM processing.
 */
export async function extractPdfText(buffer: Buffer): Promise<string> {
  // Dynamic import to avoid edge runtime issues
  const pdfParse = (await import('pdf-parse')).default

  const data = await pdfParse(buffer, {
    // Limit to first 50 pages to avoid runaway processing
    max: 50,
  })

  return cleanResumeText(data.text)
}

/**
 * Normalises extracted PDF text:
 * - Collapses excessive blank lines
 * - Removes null bytes and weird control characters
 * - Trims trailing whitespace on each line
 */
function cleanResumeText(raw: string): string {
  return raw
    .replace(/\x00/g, '')                    // null bytes
    .replace(/[^\S\n]+/g, ' ')               // collapse horizontal whitespace
    .replace(/\n{3,}/g, '\n\n')              // max 2 consecutive newlines
    .split('\n')
    .map((line) => line.trim())
    .filter((line, i, arr) => {
      // Remove lines that are only noise (page numbers, etc.)
      if (/^\d+$/.test(line)) return false
      return true
    })
    .join('\n')
    .trim()
}

/**
 * Converts a Web API File/Blob to a Node.js Buffer.
 * Used in App Router API routes where `request.formData()` returns Web API types.
 */
export async function fileToBuffer(file: File): Promise<Buffer> {
  const arrayBuffer = await file.arrayBuffer()
  return Buffer.from(arrayBuffer)
}
