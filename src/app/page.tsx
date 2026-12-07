import { HomeClient } from "@/components/HomeClient";
import { StructuredData } from "@/components/seo/StructuredData";
import { ThemeSeoContent } from "@/components/seo/ThemeSeoContent";
import type { Metadata } from "next";

// Set here rather than in the root layout: a layout's canonical is inherited
// by every route that doesn't override it, including the 404 page.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <ThemeSeoContent />
      <StructuredData />
      <HomeClient />
    </>
  );
}
