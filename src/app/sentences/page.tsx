import type { Metadata } from "next";
import { ClientOnly } from "@/components/ClientOnly";
import { PageHeader } from "@/components/PageHeader";
import { SentencesPractice } from "@/components/practice/SentencesPractice";

export const metadata: Metadata = { title: "Предложения · Română" };

export default function Page() {
  return (
    <>
      <PageHeader href="/sentences" />
      <ClientOnly>
        <SentencesPractice />
      </ClientOnly>
    </>
  );
}
