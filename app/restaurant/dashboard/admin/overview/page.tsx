import { redirect } from "next/navigation";

export default function AdminOverviewPage() {
  redirect("/restaurant-dashboard/manager/overview");
}

