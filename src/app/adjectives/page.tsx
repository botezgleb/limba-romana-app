import type { Metadata } from "next";
import { ClientOnly } from "@/components/ClientOnly";
import { PageHeader } from "@/components/PageHeader";
import { AdjectivesPractice } from "@/components/practice/AdjectivesPractice";

export const metadata: Metadata = { title: "Прилагательные · Română" };

export default function Page() {
  return (
    <>
      <PageHeader href="/adjectives" />
      <ClientOnly>
        <AdjectivesPractice />
      </ClientOnly>
    </>
  );
}
