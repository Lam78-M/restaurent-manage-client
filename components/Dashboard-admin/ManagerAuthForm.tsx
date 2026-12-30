"use client";

import { Suspense } from "react";
import ManagerLoginForm from "@/components/shared/ManagerLoginForm";

export default function LegacyManagerAuthForm() {
  return (
    <Suspense fallback={null}>
      <ManagerLoginForm />
    </Suspense>
  );
}
