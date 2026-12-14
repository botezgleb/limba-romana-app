import type { Metadata } from "next";
import { ClientOnly } from "@/components/ClientOnly";
import { PageHeader } from "@/components/PageHeader";
import { NounsPractice } from "@/components/practice/NounsPractice";

export const metadata: Metadata = { title: "Существительные · Română" };

export default function Page() {
  return (
    <>
      <PageHeader href="/nouns" />
      <ClientOnly>
        <NounsPractice />
      </ClientOnly>
    </>
  );
}
