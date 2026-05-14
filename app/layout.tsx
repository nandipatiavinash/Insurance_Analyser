import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Insurance Advisor — Compare Health Insurance Intelligently",
  description:
    "India's smartest health insurance comparison platform. Compare 15+ policies, surface hidden clauses, and get AI-powered recommendations tailored to your profile.",
  keywords: ["health insurance India", "insurance comparison", "AI insurance advisor", "best health insurance 2024"],
  openGraph: {
    title: "AI Insurance Advisor",
    description: "Compare health insurance intelligently. Not just premiums — understand hidden clauses, coverage traps, and get honest AI recommendations.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-white text-slate-900 font-sans antialiased selection:bg-brand-100 selection:text-brand-800">
        {/* Global disclaimer bar */}
        <div className="bg-slate-900 text-slate-400 text-center py-1.5 px-4 text-xs tracking-wide">
          Educational comparison platform — not certified financial advice.{" "}
          <span className="text-slate-300">All data is indicative mock data for demonstration.</span>
        </div>
        {children}
      </body>
    </html>
  );
}
