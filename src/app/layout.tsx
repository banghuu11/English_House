import type { Metadata } from 'next';
import { Be_Vietnam_Pro, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';

const beVietnam = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans'
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-display'
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '700', '800'],
  variable: '--font-mono'
});

export const metadata: Metadata = {
  title: 'English House // LOCK-IN 450 TOEIC Trainer',
  description:
    'Nền tảng luyện thi TOEIC mục tiêu 450+ với 250 từ vựng ETS, 140 câu Part 5, 80 câu Nghe Part 2, Chép chính tả 330 câu và Bí kíp chuẩn ETS.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      className={`${beVietnam.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
