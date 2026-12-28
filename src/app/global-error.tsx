"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 text-[#0F172A] font-sans antialiased">
        <section className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Unexpected Application Error
          </h1>
          <p className="mt-2.5 text-sm leading-6 text-[#475569]">
            AbarBazar ran into a critical issue while rendering this page. Please
            try reloading.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-[#15803D] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#166534]"
          >
            Try Again
          </button>
        </section>
      </body>
    </html>
  );
}
