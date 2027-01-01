"use client";

/** Fetches the 3D code early, when a visitor points at a way into the Sanctum. */
export const preloadSanctum = () => void import("@/components/scene/KnightSanctumCanvas").catch(() => {});
