import React from "react";
import HardwareLoader from "@/components/ui/HardwareLoader";

export default function Loading() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#FAF7F2]/50">
      <HardwareLoader
        size="lg"
        label="Loading Hardware Inventory..."
        sublabel="Querying verified components & specifications"
      />
    </div>
  );
}
