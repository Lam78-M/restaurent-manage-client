import { Suspense } from "react";
import ManagerAuthForm from "@/components/Dashboard-admin/ManagerAuthForm";
import { Loader2 } from "lucide-react";

export const metadata = {
  title: "Manager Portal | DineFlow",
  description: "Secure login and registration for restaurant managers",
};

export default function RestaurantDashboardAdminPage() {
  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <Suspense
        fallback={
          <div className="flex flex-col items-center justify-center p-12 text-brand-primary">
            <Loader2 className="animate-spin text-accent-gold" size={32} />
            <p className="mt-3 text-sm text-brand-secondary">
              Loading Manager Portal...
            </p>
          </div>
        }
      >
        <ManagerAuthForm />
      </Suspense>
    </div>
  );
}
