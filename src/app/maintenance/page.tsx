"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function MaintenancePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/");
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] text-[#111827]">
      <div className="text-center p-8">
        <h1 className="text-xl font-bold font-heading mb-2">Welcome to Partsly</h1>
        <p className="text-sm text-neutral-600">Redirecting to store...</p>
      </div>
    </div>
  );
}
