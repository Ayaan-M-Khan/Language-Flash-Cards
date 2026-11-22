import Link from 'next/link';
import { BookOpen, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#09090B] text-zinc-900 dark:text-zinc-100 flex flex-col items-center justify-center p-6 text-center antialiased transition-colors">
      <div className="w-full max-w-md bg-white dark:bg-[#111114] rounded-2xl p-8 border border-zinc-200/80 dark:border-white/[0.08] shadow-[0_1px_2px_rgba(15,23,42,0.03),0_12px_32px_-16px_rgba(15,23,42,0.08)] flex flex-col items-center">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/40 flex items-center justify-center mb-5">
          <BookOpen className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 mb-2">
          Page not found
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 max-w-xs mb-6 text-xs sm:text-sm leading-relaxed">
          The flashcard deck or page you are looking for does not exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-blue-600 text-white font-medium text-sm shadow-xs hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Study</span>
        </Link>
      </div>
    </div>
  );
}
