import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getServerRestaurantConfig } from "@/lib/server-restaurant";
import TemplatePageClient from "@/components/shared/TemplatePageClient";

async function TenantHomeInner({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getServerRestaurantConfig(slug);
  if (result.status !== "ok") notFound();
  return <TemplatePageClient restaurant={result.data} mode="home" />;
}

export default function TenantHomePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-brand-muted">Loading...</div>}>
      <TenantHomeInner params={params} />
    </Suspense>
  );
}
