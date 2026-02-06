import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Kovasect',
  description: 'Secure Multi-Tenant SaaS',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
