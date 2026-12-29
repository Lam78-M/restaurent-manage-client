import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingOrderButton from "@/components/FloatingOrderButton";
import { CartProvider } from "@/lib/cart-context";

export const metadata: Metadata = {
  title: "SAVOR Restaurant | QR Digital Menu & Table Orders",
  description: "Complete restaurant QR digital menu, kitchen management, and billing system.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="flex min-h-full flex-col font-sans">
        <CartProvider>
          <Navbar />
          {children}
          <FloatingOrderButton />
          <Footer />
        </CartProvider>
        <Toaster
          position="bottom-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: "var(--surface-warm-cream)",
              color: "var(--brand-forest-green)",
              border: "1px solid var(--border-soft-beige)",
              borderRadius: "12px",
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
