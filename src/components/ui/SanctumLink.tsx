"use client";
import type { ReactNode } from "react";
import { preloadSanctum } from "@/lib/preloadSanctum";
import { SANCTUM_HASH } from "@/lib/sanctum";

/** A plain link into the 3D view that starts loading it when the visitor shows interest. */
export default function SanctumLink({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <a href={SANCTUM_HASH} onPointerEnter={preloadSanctum} onFocus={preloadSanctum} className={className}>
      {children}
    </a>
  );
}
