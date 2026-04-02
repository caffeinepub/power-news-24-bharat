import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Principal } from "@dfinity/principal";
import { useNavigate } from "@tanstack/react-router";
import {
  BarChart3,
  Heart,
  Loader2,
  Newspaper,
  PlusCircle,
  RefreshCw,
  Rss,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { NewsArticleInput } from "../backend";
import { useAppContext } from "../context/AppContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetFeedAndTransform,
  useLatestArticles,
  useRssFeed,
  useSetRssFeed,
  useSubmitArticle,
  useSubmitArticleIfNotExisting,
} from "../hooks/useQueries";

const CATEGORIES = [
  "Politics",
  "Sports",
  "Entertainment",
  "Business",
  "Technology",
  "Health",
  "World",
  "Local",
];

interface ParsedFeedItem {
  title: string;
  description: string;
  link: string;
  imageUrl: string;
  pubDate: string;
}

export default function DashboardPage() {
  const { identity } = useInternetIdentity();
  const { isLoggedIn, isApproved, isLoading } = useAppContext();
  const navigate = useNavigate();

  const principal = identity?.getPrincipal();
  const { data: latestArticles, isLoading: articlesLoading } =
    useLatestArticles(100n);
  const { data: rssFeedUrl } = useRssFeed(principal);
  const setRssFeed = useSetRssFeed();
  const submitArticle = useSubmitArticle();
  const submitIfNotExisting = useSubmitArticleIfNotExisting();
  const getFeed = useGetFeedAndTransform();

  const [newFeedUrl, setNewFeedUrl] = useState("");
  const [fetchedItems, setFetchedItems] = useState<ParsedFeedItem[]>([]);
  const [manualForm, setManualForm] = useState<
    Omit<NewsArticleInput, "affiliateId">
  >({
    title: "",
    description: "",
    sourceUrl: "",
    sourceName: "",
    imageUrl: "",
    category: "Politics",
    isBreakingNews: false,
  });

  useEffect(() => {
    if (!isLoading && (!isLoggedIn || !isApproved)) {
      navigate({ to: "/login" });
    }
  }, [isLoggedIn, isApproved, isLoading, navigate]);

  useEffect(() => {
    if (rssFeedUrl) setNewFeedUrl(rssFeedUrl);
  }, [rssFeedUrl]);

  const myPrincipalStr = principal?.toString();
  const myArticles =
    latestArticles?.filter(
      (a) => a.affiliateId.toString() === myPrincipalStr,
    ) ?? [];
  const totalLikes = myArticles.reduce((s, a) => s + Number(a.likes), 0);

  const handleUpdateFeed = async () => {
    if (!newFeedUrl.trim()) return;
    try {
      await setRssFeed.mutateAsync(newFeedUrl.trim());
      toast.success("RSS Feed URL updated!");
    } catch {
      toast.error("Failed to update RSS Feed.");
    }
  };

  const handleFetchRss = async () => {
    const urlToFetch = newFeedUrl || rssFeedUrl || "";
    if (!urlToFetch) {
      toast.error("Enter an RSS Feed URL first.");
      return;
    }
    try {
      const result = await getFeed.mutateAsync({
        url: urlToFetch,
        feedType: "rss",
      });
      const parsed: ParsedFeedItem[] = JSON.parse(result);
      setFetchedItems(Array.isArray(parsed) ? parsed : []);
      toast.success(
        `Fetched ${Array.isArray(parsed) ? parsed.length : 0} articles.`,
      );
    } catch {
      toast.error("Failed to fetch RSS feed. Check the URL.");
    }
  };

  const handleImportItem = async (item: ParsedFeedItem) => {
    if (!principal) return;
    const input: NewsArticleInput = {
      title: item.title,
      description: item.description,
      sourceUrl: item.link,
      sourceName: manualForm.sourceName || "RSS Feed",
      imageUrl: item.imageUrl || "",
      affiliateId: principal,
      category: manualForm.category,
      isBreakingNews: false,
    };
    try {
      await submitIfNotExisting.mutateAsync(input);
      toast.success("Article imported!");
    } catch {
      toast.error("Import failed.");
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!principal) {
      toast.error("Not logged in.");
      return;
    }
    try {
      const id = await submitArticle.mutateAsync({
        ...manualForm,
        affiliateId: principal,
      });
      toast.success(`Article submitted! ID: ${id}`);
      setManualForm({
        title: "",
        description: "",
        sourceUrl: "",
        sourceName: "",
        imageUrl: "",
        category: "Politics",
        isBreakingNews: false,
      });
    } catch {
      toast.error("Submission failed.");
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-navy" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Affiliate Dashboard
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Principal:{" "}
          <span className="font-mono text-xs">{myPrincipalStr ?? "–"}</span>
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card className="shadow-card" data-ocid="dashboard.card">
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="bg-navy/10 rounded-full p-3">
              <Newspaper className="h-6 w-6 text-navy" />
            </div>
            <div>
              <p className="text-2xl font-bold font-display">
                {myArticles.length}
              </p>
              <p className="text-sm text-muted-foreground">
                Articles Submitted
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card" data-ocid="dashboard.card">
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="bg-news-red/10 rounded-full p-3">
              <Heart className="h-6 w-6 text-news-red" />
            </div>
            <div>
              <p className="text-2xl font-bold font-display">{totalLikes}</p>
              <p className="text-sm text-muted-foreground">Total Likes</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card" data-ocid="dashboard.card">
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="bg-green-100 rounded-full p-3">
              <BarChart3 className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold font-display">
                {myArticles.filter((a) => a.isBreakingNews).length}
              </p>
              <p className="text-sm text-muted-foreground">Breaking News</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="rss">
        <TabsList className="mb-4">
          <TabsTrigger value="rss" data-ocid="dashboard.tab">
            <Rss className="h-4 w-4 mr-1.5" />
            RSS Feed
          </TabsTrigger>
          <TabsTrigger value="manual" data-ocid="dashboard.tab">
            <PlusCircle className="h-4 w-4 mr-1.5" />
            Submit News
          </TabsTrigger>
          <TabsTrigger value="articles" data-ocid="dashboard.tab">
            <Newspaper className="h-4 w-4 mr-1.5" />
            My Articles
          </TabsTrigger>
        </TabsList>

        {/* RSS Feed Tab */}
        <TabsContent value="rss">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-display">
                RSS Feed Management
              </CardTitle>
              <CardDescription>
                Manage your website's RSS feed URL and import news articles.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newFeedUrl}
                  onChange={(e) => setNewFeedUrl(e.target.value)}
                  placeholder="https://yourwebsite.com/feed"
                  className="flex-1"
                  data-ocid="dashboard.input"
                />
                <Button
                  onClick={handleUpdateFeed}
                  disabled={setRssFeed.isPending}
                  className="bg-navy hover:bg-navy/90 text-white shrink-0"
                  data-ocid="dashboard.save_button"
                >
                  {setRssFeed.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Update"
                  )}
                </Button>
              </div>

              <Button
                variant="outline"
                onClick={handleFetchRss}
                disabled={getFeed.isPending}
                className="border-navy/30 text-navy hover:bg-navy hover:text-white"
                data-ocid="dashboard.primary_button"
              >
                {getFeed.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />{" "}
                    Fetching...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2" /> Fetch RSS Articles
                  </>
                )}
              </Button>

              {fetchedItems.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-sm">
                      {fetchedItems.length} articles fetched
                    </h4>
                    <Label className="text-xs text-muted-foreground">
                      Category for import:
                    </Label>
                    <select
                      value={manualForm.category}
                      onChange={(e) =>
                        setManualForm((p) => ({
                          ...p,
                          category: e.target.value,
                        }))
                      }
                      className="text-sm border rounded px-2 py-1"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2 max-h-80 overflow-y-auto">
                    {fetchedItems.map((item) => (
                      <div
                        key={item.title || item.link}
                        className="flex items-start justify-between gap-3 p-3 bg-muted rounded-md"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-1">
                            {item.title}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {item.link}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="shrink-0 text-xs"
                          onClick={() => handleImportItem(item)}
                          data-ocid="dashboard.secondary_button"
                        >
                          Import
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Manual Submit Tab */}
        <TabsContent value="manual">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-display">
                Submit Article Manually
              </CardTitle>
              <CardDescription>
                Manually add a news article to POWER NEWS 24 BHARAT.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleManualSubmit}
                className="space-y-4"
                data-ocid="article.modal"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="title">Article Title *</Label>
                  <Input
                    id="title"
                    value={manualForm.title}
                    onChange={(e) =>
                      setManualForm((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="Enter news headline"
                    required
                    data-ocid="article.input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="desc">Description *</Label>
                  <Textarea
                    id="desc"
                    value={manualForm.description}
                    onChange={(e) =>
                      setManualForm((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Write a short description..."
                    rows={3}
                    required
                    data-ocid="article.textarea"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="sourceUrl">Source URL *</Label>
                    <Input
                      id="sourceUrl"
                      type="url"
                      value={manualForm.sourceUrl}
                      onChange={(e) =>
                        setManualForm((p) => ({
                          ...p,
                          sourceUrl: e.target.value,
                        }))
                      }
                      placeholder="https://..."
                      required
                      data-ocid="article.input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sourceName">Source Name *</Label>
                    <Input
                      id="sourceName"
                      value={manualForm.sourceName}
                      onChange={(e) =>
                        setManualForm((p) => ({
                          ...p,
                          sourceName: e.target.value,
                        }))
                      }
                      placeholder="Daily News"
                      required
                      data-ocid="article.input"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="imageUrl">Image URL</Label>
                    <Input
                      id="imageUrl"
                      type="url"
                      value={manualForm.imageUrl}
                      onChange={(e) =>
                        setManualForm((p) => ({
                          ...p,
                          imageUrl: e.target.value,
                        }))
                      }
                      placeholder="https://..."
                      data-ocid="article.input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="category">Category *</Label>
                    <select
                      id="category"
                      value={manualForm.category}
                      onChange={(e) =>
                        setManualForm((p) => ({
                          ...p,
                          category: e.target.value,
                        }))
                      }
                      className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                      data-ocid="article.select"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="breaking"
                    checked={manualForm.isBreakingNews}
                    onChange={(e) =>
                      setManualForm((p) => ({
                        ...p,
                        isBreakingNews: e.target.checked,
                      }))
                    }
                    className="rounded"
                    data-ocid="article.checkbox"
                  />
                  <Label htmlFor="breaking">Mark as Breaking News</Label>
                </div>
                <Button
                  type="submit"
                  className="w-full bg-news-red hover:bg-news-red/90 text-white"
                  disabled={submitArticle.isPending}
                  data-ocid="article.submit_button"
                >
                  {submitArticle.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Article"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* My Articles Tab */}
        <TabsContent value="articles">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-display">
                My Submitted Articles
              </CardTitle>
            </CardHeader>
            <CardContent>
              {articlesLoading ? (
                <div className="space-y-2" data-ocid="dashboard.loading_state">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : myArticles.length === 0 ? (
                <div
                  className="text-center py-8 text-muted-foreground"
                  data-ocid="dashboard.empty_state"
                >
                  <Newspaper className="h-10 w-10 mx-auto mb-2 opacity-40" />
                  <p>No articles submitted yet.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {myArticles.map((article, i) => (
                    <div
                      key={article.title}
                      className="flex items-start justify-between gap-3 p-3 bg-muted/50 rounded-md"
                      data-ocid={`dashboard.item.${i + 1}`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-1">
                          {article.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant="outline" className="text-xs px-1.5">
                            {article.category}
                          </Badge>
                          {article.isBreakingNews && (
                            <Badge className="text-xs px-1.5 bg-news-red text-white">
                              Breaking
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {article.likes.toString()} likes
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
