import type { Metadata } from "next";
import { ClientOnly } from "@/components/ClientOnly";
import { PageHeader } from "@/components/PageHeader";
import { ReviewView } from "@/components/ReviewView";

export const metadata: Metadata = { title: "Повторение · Română" };

export default function Page() {
  return (
    <>
      <PageHeader href="/review" />
      <ClientOnly>
        <ReviewView />
      </ClientOnly>
    </>
  );
}
