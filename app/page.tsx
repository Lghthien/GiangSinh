import type { Metadata } from "next";
import Experience from "@/components/Experience";
import { buildContent, readPersonal } from "@/content/config";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Link previews (Messenger, Zalo…) show the recipient's name from ?ten=...
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const personal = readPersonal(await searchParams);
  if (!personal) return {};
  const { meta } = buildContent(personal);
  return {
    title: meta.title,
    description: meta.description,
    openGraph: { title: meta.title, description: meta.description, type: "website" },
  };
}

export default async function Page({ searchParams }: Props) {
  const initial = readPersonal(await searchParams);
  return <Experience initial={initial} />;
}
