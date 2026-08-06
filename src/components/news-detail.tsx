"use client";

import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Link as LinkIcon,
  Check,
  ChevronRight,
  Mail,
  Heart,
  Instagram,
  Twitter,
  Linkedin,
  ArrowRight,
  Quote,
  Phone,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState, useCallback } from "react";
import { usePage } from "@/lib/page-context";
import { type RawArticle } from "@/lib/news-constants";

/* ── Types ── */
interface NewsDetailProps {
  article: RawArticle;
  relatedArticles: RawArticle[];
  onBack: () => void;
  onArticleClick?: (article: RawArticle) => void;
}

/* ── Tags per category ── */
const categoryTags: Record<string, string[]> = {
  group: ["Corporate Strategy", "East Africa", "Growth", "Holding Company", "Diversified Portfolio"],
  utec: ["ICT", "Smart City", "5G", "Telecommunications", "Digital Infrastructure"],
  csr: ["Sustainability", "Reforestation", "Community Impact", "Environmental", "Green Initiative"],
  innovation: ["Digital Transformation", "Technology", "AI & ML", "Cloud", "Innovation"],
  logistics: ["Same-Day Delivery", "Logistics", "E-Commerce", "Fleet Management", "Supply Chain"],
};

/* ── Social Share Icons ── */
function SocialIconButtons() {
  const socialLinks = [
    { icon: Instagram, label: "Instagram", href: "#" },
    { icon: Twitter, label: "Twitter", href: "#" },
    { icon: Linkedin, label: "LinkedIn", href: "#" },
    { icon: Mail, label: "Email", href: "#" },
    { icon: LinkIcon, label: "Copy Link", href: "#copy" },
  ];

  const [copied, setCopied] = useState(false);

  const handleClick = useCallback(async (href: string) => {
    if (href === "#copy") {
      try {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // fallback
      }
    }
  }, []);

  return (
    <div className="flex gap-3">
      {socialLinks.map((social) => (
        <button
          key={social.label}
          onClick={() => handleClick(social.href)}
          className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:bg-secondary hover:border-jotofa-accent/30 hover:text-jotofa-accent transition-all duration-200"
          aria-label={social.label}
        >
          {social.href === "#copy" && copied ? (
            <Check className="w-4 h-4 text-cleaning-green" />
          ) : (
            <social.icon className="w-4 h-4" />
          )}
        </button>
      ))}
    </div>
  );
}

/* ── Helper: get image for article ── */
function getArticleImage(article: RawArticle): string {
  if (article.image) return article.image;
  const imageMap: Record<string, string> = {
    utec: "/images/utec.png",
    csr: "/images/cleaning.png",
    innovation: "/images/jotofa-hero-2.jpeg",
    logistics: "/images/courier.png",
    group: "/images/jotofa-hero-1.jpeg",
  };
  return imageMap[article.categoryKey] || "/images/jotofa-hero-3.jpeg";
}

function getRelatedImage(categoryKey: string): string {
  const imageMap: Record<string, string> = {
    utec: "/images/utec.png",
    csr: "/images/cleaning.png",
    innovation: "/images/jotofa-hero-2.jpeg",
    logistics: "/images/courier.png",
    group: "/images/jotofa-hero-1.jpeg",
  };
  return imageMap[categoryKey] || "/images/jotofa-hero-3.jpeg";
}

/* ── Animation Variants ── */
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.4, 0.25, 1] as [number, number, number, number] },
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: { duration: 0.3, ease: [0.25, 0.4, 0.25, 1] as [number, number, number, number] },
  },
};

/* ── Main Component ── */
export function NewsDetail({ article, relatedArticles, onBack, onArticleClick }: NewsDetailProps) {
  const { setActivePage } = usePage();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [liked, setLiked] = useState(false);

  const heroImage = getArticleImage(article);
  const tags = categoryTags[article.categoryKey] || categoryTags.group;

  const handleSubscribe = useCallback(() => {
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
    }
  }, [email]);

  return (
    <motion.div
      className="bg-background min-h-screen"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* ═══════════════════════════════════════════════════════
          EXECORA-STYLE BLOG ARTICLE LAYOUT
          Two-column grid: Article (2fr) | Sidebar (1fr)
          ═══════════════════════════════════════════════════════ */}
      <div className="mx-auto max-w-[1260px] px-4 sm:px-6 pt-8 sm:pt-12 pb-16">
        {/* Back button */}
        <motion.button
          onClick={onBack}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-jotofa-accent transition-colors mb-8 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200" />
          Back to News & Insights
        </motion.button>

        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-8 lg:gap-12">
          {/* ═══════════════════════════════════════
              LEFT COLUMN: Article Content
              ═══════════════════════════════════════ */}
          <motion.main
            className="min-w-0"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {/* Breadcrumbs */}
            <nav className="text-xs text-muted-foreground mb-4 flex items-center gap-1.5 flex-wrap">
              <button onClick={() => setActivePage("home")} className="hover:text-jotofa-accent transition-colors">
                Home
              </button>
              <span>&bull;</span>
              <button onClick={onBack} className="hover:text-jotofa-accent transition-colors">
                News & Insights
              </button>
              <span>&bull;</span>
              <span className="font-semibold text-foreground">{article.category}</span>
            </nav>

            {/* Article Title */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground leading-tight mb-5">
              {article.title}
            </h1>

            {/* Article Meta Row */}
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-muted-foreground mb-7">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                JOTOFA GROUP
              </span>
              <span className={`px-3 py-0.5 rounded-full text-xs font-medium ${article.categoryBg} ${article.categoryBorder} border ${article.categoryColor}`}>
                {article.category}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {article.readTime}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {article.date}
              </span>
              <button
                onClick={() => setLiked(!liked)}
                className="ml-auto text-muted-foreground hover:text-security-red transition-colors"
                aria-label="Like article"
              >
                <Heart className={`w-4 h-4 ${liked ? "fill-security-red text-security-red" : ""}`} />
              </button>
            </div>

            {/* Featured Image */}
            <div className="relative w-full rounded-2xl overflow-hidden mb-8 border border-border">
              <div
                className="w-full h-[250px] sm:h-[350px] lg:h-[450px] bg-cover bg-center"
                style={{ backgroundImage: `url('${heroImage}')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            </div>

            {/* Article Body */}
            <div className="article-body prose prose-lg dark:prose-invert max-w-none">
              {article.content ? (
                <div dangerouslySetInnerHTML={{ __html: article.content }} />
              ) : (
                <p className="text-muted-foreground">No content available for this article.</p>
              )}
            </div>
          </motion.main>

          {/* ═══════════════════════════════════════
              RIGHT COLUMN: Sidebar
              ═══════════════════════════════════════ */}
          <motion.aside
            className="space-y-8 lg:space-y-10 lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-2 sidebar-scroll"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            {/* Share on Social Media */}
            <section>
              <h4 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                Share on Social Media
              </h4>
              <SocialIconButtons />
            </section>

            {/* All Tags */}
            <section>
              <h4 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                All Tags
              </h4>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1.5 rounded-full text-xs font-medium border border-border bg-secondary/50 text-foreground/80 hover:bg-jotofa-accent/10 hover:border-jotofa-accent/20 hover:text-jotofa-accent transition-all duration-200 cursor-pointer"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </section>

            {/* Related Blogs */}
            <section>
              <h4 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-4">
                Related Blogs
              </h4>
              <div className="space-y-4">
                {relatedArticles.map((related) => {
                  const relImage = getRelatedImage(related.categoryKey);
                  return (
                    <div
                      key={related.title}
                      onClick={() => {
                        if (onArticleClick) {
                          onArticleClick(related);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        } else {
                          onBack();
                        }
                      }}
                      className="flex gap-3 group cursor-pointer"
                    >
                      <div
                        className="w-[70px] h-[60px] rounded-lg bg-cover bg-center shrink-0 border border-border"
                        style={{ backgroundImage: `url('${relImage}')` }}
                      />
                      <div className="min-w-0">
                        <h5 className="text-sm font-medium text-foreground leading-snug mb-1 group-hover:text-jotofa-accent transition-colors line-clamp-2">
                          {related.title}
                        </h5>
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {related.date}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Newsletter Box */}
            <section className="p-5 rounded-2xl border border-border bg-card">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Join Our Newsletter
              </h3>
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                Get expert insights on business strategy, growth frameworks, and performance delivered to your inbox.
              </p>
              {subscribed ? (
                <div className="flex items-center gap-2 text-cleaning-green text-sm font-medium p-3 rounded-lg bg-cleaning-green/10">
                  <Check className="w-4 h-4" />
                  You&apos;re subscribed!
                </div>
              ) : (
                <>
                  <input
                    type="email"
                    placeholder="example@yourmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSubscribe()}
                    className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-jotofa-accent/30 focus:border-jotofa-accent transition-all mb-3"
                  />
                  <button
                    onClick={handleSubscribe}
                    className="w-full py-2.5 rounded-lg border border-border bg-background text-sm font-medium text-foreground hover:bg-secondary hover:border-jotofa-accent/30 transition-all duration-200"
                  >
                    Subscribe
                  </button>
                </>
              )}
            </section>
          </motion.aside>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════
          CTA BANNER — Execora-style bottom section
          ═══════════════════════════════════════════════════════ */}
      <div className="mx-auto max-w-[1260px] px-4 sm:px-6 mb-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6 }}
          className="relative rounded-3xl overflow-hidden min-h-[260px] sm:min-h-[300px] flex items-center"
        >
          {/* Background image */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url('/images/jotofa-hero-3.jpeg')" }}
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-jotofa-navy/90 via-jotofa-navy/70 to-jotofa-navy/30" />

          <div className="relative z-10 p-8 sm:p-10 lg:p-12 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              Prefer to Talk to Us Directly?
            </h2>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed mb-6">
              Get tailored support from our team for specific inquiries or quick questions. We&apos;re here to help you find the right solutions.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setActivePage("contact")}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-jotofa-navy font-semibold text-sm hover:bg-white/90 transition-all duration-200 hover:shadow-lg"
              >
                Contact Us
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="tel:+255794974996"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-white/30 text-white font-medium text-sm hover:bg-white/10 transition-all duration-200"
              >
                <Phone className="w-4 h-4" />
                Call Us Now
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
