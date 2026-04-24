import type {Metadata} from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Batch Imagen',
  description: 'Batch image generation tool interface for fashion E-commerce',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F9FAFB] text-slate-900 font-sans antialiased text-sm" suppressHydrationWarning>
        <div className="mx-auto w-full max-w-7xl pt-12 pb-24 px-4 sm:px-6 lg:px-8">
          {children}
        </div>
      </body>
    </html>
  );
}
