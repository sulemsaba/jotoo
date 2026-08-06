import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { News } from "@/components/news";
import { Footer } from "@/components/footer";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { getNews } from "@/lib/api";
import { mapArticle } from "@/lib/news-constants";

export const metadata: Metadata = {
  title: "News & Insights",
  description:
    "Stay updated with the latest news, insights, and press releases from JOTOFA GROUP and our subsidiaries — covering ICT, logistics, security, cleaning, and staffing in East Africa.",
  openGraph: {
    title: "News & Insights — JOTOFA GROUP",
    description:
      "Stay updated with the latest news, insights, and press releases from JOTOFA GROUP and our subsidiaries.",
    images: [{ url: "/images/jotofa-hero-1.webp", width: 1200, height: 630, alt: "JOTOFA GROUP News" }],
  },
};

export default async function NewsPage() {
  let initialArticles: ReturnType<typeof mapArticle>[] | null = null;
  try {
    const data = await getNews();
    initialArticles = data.map(mapArticle);
  } catch {
    // Fall back to client-side fetch if API unavailable during SSR
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-16">
        <News initialArticles={initialArticles || undefined} />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
