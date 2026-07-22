import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PRAHARI - Maritime Risk Intelligence',
  description: 'AI-powered maritime risk intelligence dashboard for monitoring vessel traffic and assessing geopolitical risks',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-900 text-white antialiased">{children}</body>
    </html>
  )
}