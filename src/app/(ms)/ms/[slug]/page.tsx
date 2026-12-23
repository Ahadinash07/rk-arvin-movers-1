import { pageMetadata, PageView } from "@/components/site/PageView";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ preview?: string }> };

export async function generateMetadata({ params, searchParams }: Props) {
  return pageMetadata("ms", (await params).slug, (await searchParams).preview === "1");
}

export default async function Page({ params, searchParams }: Props) {
  return <PageView lang="ms" slug={(await params).slug} searchParams={searchParams} />;
}
