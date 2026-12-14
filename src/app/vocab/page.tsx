import type { Metadata } from "next";
import { ClientOnly } from "@/components/ClientOnly";
import { PageHeader } from "@/components/PageHeader";
import { VocabPractice } from "@/components/practice/VocabPractice";

export const metadata: Metadata = { title: "Слова · Română" };

export default function Page() {
  return (
    <>
      <PageHeader href="/vocab" />
      <ClientOnly>
        <VocabPractice />
      </ClientOnly>
    </>
  );
}
