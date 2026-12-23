import { pageMetadata, PageView } from "@/components/site/PageView";

type Props = { searchParams: Promise<{ preview?: string }> };

export const generateMetadata = async ({ searchParams }: Props) => pageMetadata("ms", "", (await searchParams).preview === "1");

export default function Page({ searchParams }: Props) {
  return <PageView lang="ms" slug="" searchParams={searchParams} />;
}
