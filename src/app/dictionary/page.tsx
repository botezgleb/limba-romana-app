import type { Metadata } from "next";
import { DictionaryView } from "@/components/DictionaryView";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Словарь · Română" };

export default function Page() {
  return (
    <>
      <PageHeader href="/dictionary" />
      <DictionaryView />
    </>
  );
}
