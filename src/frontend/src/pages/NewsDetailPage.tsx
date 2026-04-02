import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Calendar, ExternalLink, Heart, Share2 } from "lucide-react";
import { SiFacebook, SiWhatsapp, SiX } from "react-icons/si";
import { toast } from "sonner";
import { useLatestArticles, useLikeArticle } from "../hooks/useQueries";

function formatDate(nanoseconds: bigint): string {
  const ms = Number(nanoseconds / 1_000_000n);
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const CATEGORY_COLORS: Record<string, string> = {
  Politics: "bg-news-red/10 text-news-red border-news-red/30",
  Sports: "bg-green-100 text-green-700 border-green-300",
  Entertainment: "bg-purple-100 text-purple-700 border-purple-300",
  Business: "bg-amber-100 text-amber-700 border-amber-300",
  Technology: "bg-blue-100 text-blue-700 border-blue-300",
  Health: "bg-emerald-100 text-emerald-700 border-emerald-300",
  World: "bg-cyan-100 text-cyan-700 border-cyan-300",
  Local: "bg-orange-100 text-orange-700 border-orange-300",
};

export default function NewsDetailPage() {
  const params = useParams({ from: "/news/$title" });
  const navigate = useNavigate();
  const decodedTitle = decodeURIComponent(params.title);

  const { data: articles, isLoading } = useLatestArticles(20n);
  const likeMutation = useLikeArticle();

  const article = articles?.find((a) => a.title === decodedTitle);
  const related =
    articles
      ?.filter(
        (a) => a.category === article?.category && a.title !== decodedTitle,
      )
      .slice(0, 4) ?? [];

  const handleLike = () => {
    if (!article) return;
    likeMutation.mutate(article.title, {
      onSuccess: () => toast.success("Liked!"),
      onError: () => toast.error("Could not like. Please login first."),
    });
  };

  if (isLoading) {
    return (
      <div
        className="container mx-auto px-4 py-12 max-w-4xl"
        data-ocid="news_detail.loading_state"
      >
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-32 bg-muted rounded" />
          <div className="aspect-video bg-muted rounded-xl" />
          <div className="h-10 bg-muted rounded" />
          <div className="h-4 bg-muted rounded w-3/4" />
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-4 bg-muted rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div
        className="container mx-auto px-4 py-12 max-w-4xl text-center"
        data-ocid="news_detail.error_state"
      >
        <h2 className="font-display text-2xl font-bold mb-4">खबर नहीं मिली</h2>
        <p className="text-muted-foreground mb-6">यह खबर उपलब्ध नहीं है।</p>
        <Button
          onClick={() => navigate({ to: "/" })}
          className="bg-navy hover:bg-navy/90 text-white"
          data-ocid="news_detail.primary_button"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          होमपेज पर जाएं
        </Button>
      </div>
    );
  }

  const shareText = encodeURIComponent(article.title);
  const shareLink = encodeURIComponent(article.sourceUrl);
  const categoryClass =
    CATEGORY_COLORS[article.category] ??
    "bg-gray-100 text-gray-700 border-gray-300";

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Back button */}
      <Button
        variant="ghost"
        onClick={() => navigate({ to: "/" })}
        className="mb-6 text-navy hover:text-navy/80 hover:bg-navy/5 -ml-2"
        data-ocid="news_detail.secondary_button"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        वापस जाएं
      </Button>

      {/* Hero image */}
      <div className="relative aspect-video overflow-hidden rounded-xl mb-6 shadow-lg">
        <img
          src={
            article.imageUrl ||
            `https://picsum.photos/seed/${article.title.length + 100}/1200/675`
          }
          alt={article.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "https://picsum.photos/seed/news/1200/675";
          }}
        />
        {article.isBreakingNews && (
          <span className="absolute top-4 left-4 bg-news-red text-white text-sm font-bold px-3 py-1 uppercase tracking-wider shadow-lg">
            🔴 Breaking News
          </span>
        )}
      </div>

      {/* Meta badges */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Badge
          variant="outline"
          className={`text-sm font-semibold border ${categoryClass}`}
        >
          {article.category}
        </Badge>
        {article.isBreakingNews && (
          <Badge className="bg-news-red text-white text-sm">Breaking</Badge>
        )}
        <span className="flex items-center gap-1 text-sm text-muted-foreground">
          <Calendar className="h-3.5 w-3.5" />
          {formatDate(article.publishDate)}
        </span>
      </div>

      {/* Title */}
      <h1 className="font-display text-2xl md:text-3xl lg:text-4xl font-bold text-foreground leading-tight mb-4">
        {article.title}
      </h1>

      {/* Source */}
      <a
        href={article.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-navy font-semibold hover:text-news-red transition-colors mb-6"
        data-ocid="news_detail.link"
      >
        {article.sourceName}
        <ExternalLink className="h-3.5 w-3.5" />
      </a>

      <Separator className="mb-6" />

      {/* Full description */}
      <div className="prose max-w-none mb-8">
        <p className="text-foreground text-base md:text-lg leading-relaxed">
          {article.description}
        </p>
      </div>

      <Separator className="mb-6" />

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
        <button
          type="button"
          onClick={handleLike}
          disabled={likeMutation.isPending}
          className="flex items-center gap-2 text-base text-muted-foreground hover:text-news-red transition-colors px-4 py-2 rounded-lg border border-border hover:border-news-red/30"
          data-ocid="news_detail.toggle"
        >
          <Heart
            className={`h-5 w-5 ${
              likeMutation.isPending ? "animate-pulse text-news-red" : ""
            }`}
          />
          <span>{article.likes.toString()} Likes</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground flex items-center gap-1">
            <Share2 className="h-4 w-4" />
            Share:
          </span>
          <a
            href={`https://wa.me/?text=${shareText}%20${shareLink}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 bg-green-500 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-green-600 transition-colors"
            data-ocid="news_detail.secondary_button"
          >
            <SiWhatsapp className="h-4 w-4" />
            WhatsApp
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${shareLink}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-blue-700 transition-colors"
            data-ocid="news_detail.secondary_button"
          >
            <SiFacebook className="h-4 w-4" />
            Facebook
          </a>
          <a
            href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareLink}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 bg-foreground text-background px-3 py-1.5 rounded-lg text-sm hover:bg-foreground/80 transition-colors"
            data-ocid="news_detail.secondary_button"
          >
            <SiX className="h-4 w-4" />X
          </a>
        </div>
      </div>

      {/* Related articles */}
      {related.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-bold text-foreground mb-4">
            और खबरें ({article.category})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map((rel, i) => (
              <button
                key={rel.title}
                type="button"
                onClick={() =>
                  navigate({
                    to: "/news/$title",
                    params: { title: encodeURIComponent(rel.title) },
                  })
                }
                className="flex gap-3 p-3 rounded-lg border border-border hover:border-navy/30 hover:bg-muted/50 transition-colors text-left"
                data-ocid={`news_detail.item.${i + 1}`}
              >
                <div className="w-20 h-16 shrink-0 overflow-hidden rounded-md bg-muted">
                  <img
                    src={
                      rel.imageUrl ||
                      `https://picsum.photos/seed/${rel.title.length + i}/160/120`
                    }
                    alt={rel.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        `https://picsum.photos/seed/${i + 10}/160/120`;
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground line-clamp-2 leading-snug">
                    {rel.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {rel.sourceName}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
