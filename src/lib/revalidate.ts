import { revalidatePath } from "next/cache";

/** Invalidates Next.js route/layout caches after a live content, media, or backup change. */
export function revalidateSite() {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/(en)", "layout");
    revalidatePath("/(ms)", "layout");
    revalidatePath("/sitemap.xml");
    revalidatePath("/robots.txt");
  } catch {
    // Runs outside a Next.js request context during unit tests and CLI scripts.
  }
}
