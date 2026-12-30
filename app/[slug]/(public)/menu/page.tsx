import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getServerRestaurantConfig } from "@/lib/server-restaurant";
import TemplatePageClient from "@/components/shared/TemplatePageClient";

async function TenantMenuInner({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getServerRestaurantConfig(slug);
  if (result.status !== "ok") notFound();
  return <TemplatePageClient restaurant={result.data} mode="menu" />;
}

export default function TenantMenuPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-brand-muted">Loading menu...</div>}>
      <TenantMenuInner params={params} />
    </Suspense>
  );
}
