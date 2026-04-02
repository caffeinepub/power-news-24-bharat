import { Zap } from "lucide-react";
import type { NewsArticle } from "../backend";

interface Props {
  articles: NewsArticle[];
}

export default function BreakingNewsTicker({ articles }: Props) {
  if (articles.length === 0) return null;

  const tickerText = articles.map((a) => `🔴 ${a.title}`).join("     ◆     ");

  return (
    <div
      className="bg-news-red text-white text-sm overflow-hidden"
      data-ocid="breaking_news.panel"
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center">
          <div className="flex items-center gap-1.5 bg-white/20 px-3 py-2 shrink-0 font-bold uppercase tracking-wider text-xs">
            <Zap className="h-3.5 w-3.5 fill-white" />
            Breaking
          </div>
          <div className="flex-1 overflow-hidden py-2">
            <span className="animate-ticker font-medium">{tickerText}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
