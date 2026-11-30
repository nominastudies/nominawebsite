"use client";

import { useRouter } from "next/navigation";

export function BackButton({ label }: { label: string }) {
  const router = useRouter();

  return (
    <button
      className="portal-button portal-button--secondary"
      type="button"
      onClick={() => router.back()}
    >
      {label}
    </button>
  );
}
