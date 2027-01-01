import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "DineFlow | Multi-Restaurant QR Digital Menu & SaaS",
  description:
    "Multi-restaurant QR digital menu, kitchen display, billing, and management platform.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col font-sans bg-surface-warm text-text-main">
        {children}
        <Toaster
          position="bottom-center"
          containerStyle={{ zIndex: 9999 }}
          toastOptions={{
            duration: 4000,
            style: {
              background: "var(--surface-warm-cream)",
              color: "var(--brand-forest-green)",
              border: "1px solid var(--border-soft-beige)",
              borderRadius: "12px",
              maxWidth: "min(92vw, 420px)",
              fontSize: "13px",
              fontWeight: 600,
            },
            success: {
              iconTheme: {
                primary: "var(--brand-forest-green)",
                secondary: "var(--surface-pure-white)",
              },
            },
            error: {
              iconTheme: {
                primary: "var(--status-danger-text)",
                secondary: "var(--surface-pure-white)",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
