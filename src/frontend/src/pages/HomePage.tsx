import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSearch } from "@tanstack/react-router";
import { Loader2, TrendingUp } from "lucide-react";
import { useState } from "react";
import type { NewsArticle } from "../backend";
import BreakingNewsTicker from "../components/BreakingNewsTicker";
import NewsCard from "../components/NewsCard";
import { SAMPLE_NEWS } from "../data/sampleNews";
import {
  useBreakingNews,
  useLatestArticles,
  useSearchArticles,
  useTrendingArticles,
} from "../hooks/useQueries";

const CATEGORIES = [
  "All",
  "Politics",
  "Sports",
  "Entertainment",
  "Technology",
  "Business",
  "Health",
  "World",
  "Local",
];

export default function HomePage() {
  const search = useSearch({ strict: false }) as { q?: string };
  const searchQuery = search.q ?? "";
  const [activeCategory, setActiveCategory] = useState("All");

  const { data: latestArticles, isLoading: latestLoading } =
    useLatestArticles(20n);
  const { data: breakingNews } = useBreakingNews();
  const { data: trendingArticles } = useTrendingArticles(0n);
  const { data: searchResults, isLoading: searchLoading } =
    useSearchArticles(searchQuery);

  const hasData = latestArticles && latestArticles.length > 0;
  const allArticles: NewsArticle[] = hasData ? latestArticles : SAMPLE_NEWS;
  const breaking: NewsArticle[] =
    breakingNews && breakingNews.length > 0
      ? breakingNews
      : SAMPLE_NEWS.filter((n) => n.isBreakingNews);
  const trending: NewsArticle[] =
    trendingArticles && trendingArticles.length > 0
      ? trendingArticles
      : [...SAMPLE_NEWS].sort((a, b) => Number(b.likes - a.likes)).slice(0, 5);

  const displayArticles: NewsArticle[] = searchQuery
    ? (searchResults ?? [])
    : activeCategory === "All"
      ? allArticles
      : allArticles.filter((a) => a.category === activeCategory);

  return (
    <div>
      {/* Breaking news ticker */}
      <BreakingNewsTicker articles={breaking} />

      <div className="container mx-auto px-4 py-6">
        {/* Category tabs */}
        <div className="mb-6 overflow-x-auto">
          <Tabs value={activeCategory} onValueChange={setActiveCategory}>
            <TabsList className="bg-navy/10 h-auto flex-nowrap w-max">
              {CATEGORIES.map((cat) => (
                <TabsTrigger
                  key={cat}
                  value={cat}
                  data-ocid="category.tab"
                  className="data-[state=active]:bg-navy data-[state=active]:text-white text-sm px-4 py-1.5"
                >
                  {cat}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Search heading */}
        {searchQuery && (
          <div className="mb-4">
            <h2 className="font-display text-xl font-bold text-foreground">
              Search results for:{" "}
              <span className="text-news-red">&ldquo;{searchQuery}&rdquo;</span>
            </h2>
            {searchLoading && (
              <p className="text-muted-foreground flex items-center gap-2 mt-1">
                <Loader2 className="h-4 w-4 animate-spin" /> Searching...
              </p>
            )}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Main news grid */}
          <div className="flex-1">
            {!searchQuery && (
              <h2 className="font-display text-2xl font-bold text-foreground mb-4 border-b-2 border-news-red pb-2">
                {activeCategory === "All" ? "Latest News" : activeCategory}
              </h2>
            )}

            {latestLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {["s1", "s2", "s3", "s4", "s5", "s6"].map((sk) => (
                  <div key={sk} className="space-y-2">
                    <Skeleton className="aspect-video w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : displayArticles.length === 0 ? (
              <div
                className="text-center py-16 text-muted-foreground"
                data-ocid="news.empty_state"
              >
                <p className="text-lg">No articles found.</p>
                <p className="text-sm mt-1">
                  Try a different category or search term.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {displayArticles.map((article, i) => (
                  <NewsCard key={article.title} article={article} index={i} />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar: Trending */}
          <aside className="lg:w-72 shrink-0">
            <div className="bg-card rounded-lg shadow-card p-4 sticky top-24">
              <h3 className="font-display font-bold text-lg text-foreground mb-4 flex items-center gap-2 border-b border-border pb-2">
                <TrendingUp className="h-5 w-5 text-news-red" />
                Trending Now
              </h3>
              <ol className="space-y-3">
                {trending.slice(0, 8).map((article, i) => (
                  <li
                    key={article.title}
                    className="flex gap-3 items-start"
                    data-ocid={`trending.item.${i + 1}`}
                  >
                    <span className="text-2xl font-display font-bold text-news-red/30 leading-none mt-0.5 w-7 shrink-0">
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground leading-snug line-clamp-2">
                        {article.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {article.sourceName} · {article.likes.toString()} likes
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
