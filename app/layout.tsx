import type { Metadata } from 'next'
import { Sora, DM_Mono } from 'next/font/google'
import './globals.css'

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  weight: ['300', '400', '500', '600', '700', '800'],
})

const dmMono = DM_Mono({
  subsets: ['latin'],
  variable: '--font-dm-mono',
  weight: ['300', '400', '500'],
})

export const metadata: Metadata = {
  title: 'PivotPath — AI Career Translation Engine',
  description:
    'Translate your master resume into the precise language of any job description. ATS-optimized, 100% honest, zero invented experience.',
  keywords: ['career pivot', 'resume optimization', 'ATS', 'job description', 'AI resume'],
  openGraph: {
    title: 'PivotPath — AI Career Translation Engine',
    description: 'Your experience. Their language.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${sora.variable} ${dmMono.variable}`}>
      <body className="bg-[#0a0a0c] text-[#e8e8e8] font-sora antialiased">
        {children}
      </body>
    </html>
  )
}
