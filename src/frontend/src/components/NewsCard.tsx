import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { Calendar, ExternalLink, Heart, Share2 } from "lucide-react";
import { SiFacebook, SiWhatsapp, SiX } from "react-icons/si";
import { toast } from "sonner";
import type { NewsArticle } from "../backend";
import { useLikeArticle } from "../hooks/useQueries";

interface Props {
  article: NewsArticle;
  index?: number;
}

function formatDate(nanoseconds: bigint): string {
  const ms = Number(nanoseconds / 1_000_000n);
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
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

export default function NewsCard({ article, index = 0 }: Props) {
  const likeMutation = useLikeArticle();
  const navigate = useNavigate();

  const handleLike = () => {
    likeMutation.mutate(article.title, {
      onSuccess: () => toast.success("Liked!"),
      onError: () => toast.error("Could not like. Please login first."),
    });
  };

  const handleReadMore = () => {
    navigate({
      to: "/news/$title",
      params: { title: encodeURIComponent(article.title) },
    });
  };

  const shareUrl = article.sourceUrl;
  const shareText = encodeURIComponent(article.title);
  const shareLink = encodeURIComponent(shareUrl);

  const categoryClass =
    CATEGORY_COLORS[article.category] ??
    "bg-gray-100 text-gray-700 border-gray-300";

  return (
    <article
      className="bg-card rounded-lg overflow-hidden shadow-card hover:shadow-lg transition-shadow duration-200 flex flex-col animate-fade-in"
      data-ocid={`news.item.${index + 1}`}
    >
      {/* Image */}
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        <img
          src={
            article.imageUrl ||
            `https://picsum.photos/seed/${article.title.length}/600/400`
          }
          alt={article.title}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              `https://picsum.photos/seed/${index + 1}/600/400`;
          }}
        />
        {article.isBreakingNews && (
          <span className="absolute top-2 left-2 bg-news-red text-white text-xs font-bold px-2 py-0.5 uppercase tracking-wider">
            Breaking
          </span>
        )}
        <Badge
          variant="outline"
          className={`absolute bottom-2 right-2 text-xs font-semibold border ${categoryClass}`}
        >
          {article.category}
        </Badge>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-display font-bold text-base md:text-lg text-foreground leading-snug mb-2 line-clamp-2">
          {article.title}
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3 mb-3 flex-1">
          {article.description}
        </p>

        {/* Meta */}
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
          <a
            href={article.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-navy hover:text-news-red transition-colors flex items-center gap-1"
          >
            {article.sourceName}
            <ExternalLink className="h-3 w-3" />
          </a>
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {formatDate(article.publishDate)}
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <button
            type="button"
            onClick={handleLike}
            disabled={likeMutation.isPending}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-news-red transition-colors"
            data-ocid={`news.toggle.${index + 1}`}
          >
            <Heart
              className={`h-4 w-4 ${likeMutation.isPending ? "animate-pulse" : ""}`}
            />
            <span>{article.likes.toString()}</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Share2 className="h-3.5 w-3.5" />
            </span>
            <a
              href={`https://wa.me/?text=${shareText}%20${shareLink}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-600 hover:text-green-700 transition-colors"
              title="Share on WhatsApp"
            >
              <SiWhatsapp className="h-4 w-4" />
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${shareLink}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-700 transition-colors"
              title="Share on Facebook"
            >
              <SiFacebook className="h-4 w-4" />
            </a>
            <a
              href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareLink}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground hover:text-muted-foreground transition-colors"
              title="Share on X"
            >
              <SiX className="h-4 w-4" />
            </a>
            <Button
              size="sm"
              variant="outline"
              className="text-xs h-7 px-2 border-navy/30 text-navy hover:bg-navy hover:text-white"
              onClick={handleReadMore}
              data-ocid={`news.secondary_button.${index + 1}`}
            >
              Read More
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
