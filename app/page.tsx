import { Suspense } from "react";
import { getServerRestaurantConfig } from "@/lib/server-restaurant";
import TemplateShell from "@/components/shared/TemplateShell";
import TemplatePageClient from "@/components/shared/TemplatePageClient";

export const metadata = {
  title: "SAVOR Restaurant | QR Digital Menu & Table Orders",
  description: "Complete restaurant QR digital menu, kitchen management, and billing system.",
};

async function RootSavorContent() {
  const result = await getServerRestaurantConfig("savor");

  if (result.status !== "ok") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-warm p-6 text-center">
        <div className="max-w-md rounded-3xl border border-border-soft bg-surface-white p-8 shadow-sm">
          <h1 className="text-2xl font-black text-brand-primary">SAVOR Restaurant</h1>
          <p className="mt-2 text-sm text-brand-muted">
            {result.status === "suspended"
              ? result.message
              : "Restaurant record is not initialized yet. Please run the Phase 1 setup migration."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <TemplateShell restaurant={result.data}>
      <TemplatePageClient restaurant={result.data} mode="home" />
    </TemplateShell>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-surface-warm text-sm text-brand-muted">
          Loading SAVOR menu...
        </div>
      }
    >
      <RootSavorContent />
    </Suspense>
  );
}
