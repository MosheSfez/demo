import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: "Santa's Workshop — Live Elf Council",
  description: 'Three elves debate gifts within your budget while Santa crowns the winner.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0c0705] text-amber-50 antialiased">
        {children}
      </body>
    </html>
  );
}
