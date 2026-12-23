"use client";
import { ErrorBody } from "@/components/site/ErrorBody";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <ErrorBody reset={reset} />;
}
