// ============================================================================
// COGNITIVE OS — ROOT LAYOUT
// Main application layout with providers
// ============================================================================

import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Cognitive OS — Premium Learning System',
  description:
    'A flagship-grade cognitive operating system for high-performing students and thinkers. Replaces Notion, Obsidian, Logseq, and every productivity app you use.',
  keywords: [
    'productivity',
    'learning',
    'study',
    'notes',
    'planner',
    'focus',
    'pomodoro',
    'knowledge management',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0c0a09" />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
