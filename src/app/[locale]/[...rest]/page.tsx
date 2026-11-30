import { notFound } from "next/navigation";

// Sends any unknown path under /en or /id to app/[locale]/not-found.tsx.
export default function CatchAll() {
  notFound();
}
