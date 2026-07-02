import type {Metadata} from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Chronicle of the Hidden',
  description: 'AI debate chamber exploring suppressed history and ancient bloodlines.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className="font-sans antialiased">
      <body suppressHydrationWarning className="bg-[#FDFCF8] text-[#1A1A1A] h-full overflow-hidden">{children}</body>
    </html>
  );
}
