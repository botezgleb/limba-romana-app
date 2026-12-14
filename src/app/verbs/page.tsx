import type { Metadata } from "next";
import { ClientOnly } from "@/components/ClientOnly";
import { PageHeader } from "@/components/PageHeader";
import { VerbsPractice } from "@/components/practice/VerbsPractice";

export const metadata: Metadata = { title: "Глаголы · Română" };

export default function Page() {
  return (
    <>
      <PageHeader href="/verbs" />
      <ClientOnly>
        <VerbsPractice />
      </ClientOnly>
    </>
  );
}
