"use client";

import { ArrowUpRight, Calendar, Clock } from "lucide-react";
import { ScrollReveal, StaggerContainer, StaggerItem } from "./scroll-reveal";
import { usePage } from "@/lib/page-context";
import { useState, useEffect } from "react";
import { getNews } from "@/lib/api";
import { mapArticle, type RawArticle } from "@/lib/news-constants";

interface NewsSectionProps {
  articles?: RawArticle[];
}

export function NewsSection({ articles: initialArticles }: NewsSectionProps = {}) {
  const { setActivePage } = usePage();
  const [articles, setArticles] = useState<RawArticle[]>(initialArticles || []);
  const [loading, setLoading] = useState(!initialArticles);

  useEffect(() => {
    if (initialArticles) return;
    let cancelled = false;
    setLoading(true);
    getNews()
      .then((data) => {
        if (!cancelled) {
          setArticles(data.map(mapArticle).slice(0, 3));
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [initialArticles]);

  if (loading) {
    return (
      <section className="relative py-20 sm:py-28">
        <div className="absolute inset-0 bg-background" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
        </div>
      </section>
    );
  }

  if (articles.length === 0) return null;

  return (
    <section className="relative py-20 sm:py-28">
      {/* Background */}
      <div className="absolute inset-0 bg-background" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-jotofa-gold/15 to-transparent" />
      <div className="absolute bottom-1/3 right-0 w-80 h-80 bg-jotofa-accent/5 rounded-full blur-[100px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <ScrollReveal className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-jotofa-accent/20 bg-jotofa-accent/5 mb-6">
            <span className="text-jotofa-gold text-sm font-medium">
              Latest Updates
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-4">
            News &{" "}
            <span className="text-gold-gradient">Insights</span>
          </h2>
          <p className="mx-auto max-w-2xl text-muted-foreground text-lg">
            Stay informed about our group&apos;s latest developments and community impact.
          </p>
        </ScrollReveal>

        {/* Compact news grid — 3 columns on desktop */}
        <StaggerContainer
          className="grid md:grid-cols-3 gap-6"
          staggerDelay={0.1}
        >
          {articles.map((item) => (
            <StaggerItem key={item.id}>
              <article
                onClick={() => setActivePage("news")}
                className="group h-full p-6 rounded-2xl bg-card border border-border hover:border-jotofa-accent/25 transition-all duration-300 hover:bg-secondary cursor-pointer"
              >
                {/* Category badge */}
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${item.categoryBg} ${item.categoryBorder} border mb-4`}
                >
                  <span
                    className={`text-xs font-medium ${item.categoryColor}`}
                  >
                    {item.category}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-base sm:text-lg font-semibold text-foreground mb-3 group-hover:text-jotofa-gold transition-colors leading-snug">
                  {item.title}
                </h3>

                {/* Excerpt */}
                <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                  {item.excerpt}
                </p>

                {/* Meta */}
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {item.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.readTime}
                    </span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-jotofa-gold transition-colors" />
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* View all link */}
        <ScrollReveal className="mt-10 text-center">
          <button
            onClick={() => setActivePage("news")}
            className="inline-flex items-center gap-2 text-jotofa-gold hover:text-jotofa-gold-light font-medium transition-colors group"
          >
            View All News & Insights
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </ScrollReveal>
      </div>
    </section>
  );
}
