import { redirect } from "next/navigation";

export default async function TenantManagerIndex({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/${slug}/manager/overview`);
}
