import { pageMetadata, PageView } from "@/components/site/PageView";

type Props = { searchParams: Promise<{ preview?: string }> };

export const generateMetadata = async ({ searchParams }: Props) => pageMetadata("en", "", (await searchParams).preview === "1");

export default function Page({ searchParams }: Props) {
  return <PageView lang="en" slug="" searchParams={searchParams} />;
}
