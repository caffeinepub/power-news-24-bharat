import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "@tanstack/react-router";
import {
  FileImage,
  Loader2,
  LogOut,
  Newspaper,
  PenLine,
  Upload,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAppContext } from "../context/AppContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useLatestArticles, useSubmitArticle } from "../hooks/useQueries";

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

const emptyForm = {
  title: "",
  description: "",
  sourceUrl: "",
  sourceName: "",
  imageUrl: "",
  category: "Local",
  isBreakingNews: false,
};

export default function ReporterPage() {
  const { isLoggedIn, isApproved, isLoading } = useAppContext();
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();
  const submitArticle = useSubmitArticle();
  const { data: articles } = useLatestArticles(50n);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState(emptyForm);
  const [imagePreview, setImagePreview] = useState("");

  const localReporter = localStorage.getItem("reporterLoggedIn") === "true";
  const principal = identity?.getPrincipal();

  useEffect(() => {
    if (!isLoading && !localReporter && (!isLoggedIn || !isApproved)) {
      navigate({ to: "/reporter-login" });
    }
  }, [isLoading, isLoggedIn, isApproved, localReporter, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("reporterLoggedIn");
    navigate({ to: "/reporter-login" });
  };

  const myArticles =
    articles?.filter(
      (a) => a.affiliateId.toString() === principal?.toString(),
    ) ?? [];

  const totalLikes = myArticles.reduce((sum, a) => sum + Number(a.likes), 0);

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setForm((prev) => ({ ...prev, imageUrl: dataUrl }));
      setImagePreview(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      toast.error("Title and description are required.");
      return;
    }
    try {
      await submitArticle.mutateAsync({
        title: form.title,
        description: form.description,
        sourceUrl: form.sourceUrl || window.location.origin,
        sourceName: form.sourceName || "Reporter - POWER NEWS 24 BHARAT",
        imageUrl: form.imageUrl,
        affiliateId: principal!,
        category: form.category,
        isBreakingNews: form.isBreakingNews,
      });
      toast.success("खबर प्रकाशित हो गई!");
      setForm(emptyForm);
      setImagePreview("");
    } catch {
      toast.error("खबर प्रकाशित नहीं हो सकी।");
    }
  };

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center py-20"
        data-ocid="reporter.loading_state"
      >
        <Loader2 className="h-8 w-8 animate-spin text-navy" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-news-red flex items-center justify-center">
            <PenLine className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">
              Reporter Dashboard
            </h1>
            <p className="text-muted-foreground text-sm">
              खबर लिखें और प्रकाशित करें
            </p>
          </div>
        </div>
        {localReporter && (
          <Button
            variant="outline"
            size="sm"
            className="border-news-red text-news-red hover:bg-news-red hover:text-white"
            onClick={handleLogout}
            data-ocid="reporter.secondary_button"
          >
            <LogOut className="h-4 w-4 mr-1" />
            Logout
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <Card className="shadow-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Newspaper className="h-8 w-8 text-navy" />
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {myArticles.length}
                </p>
                <p className="text-sm text-muted-foreground">खबरें प्रकाशित</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <span className="text-3xl">❤️</span>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {totalLikes}
                </p>
                <p className="text-sm text-muted-foreground">कुल Likes</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="write" data-ocid="reporter.tab">
        <TabsList className="mb-6">
          <TabsTrigger value="write" data-ocid="reporter.tab">
            <PenLine className="h-4 w-4 mr-2" />
            खबर लिखें
          </TabsTrigger>
          <TabsTrigger value="my-articles" data-ocid="reporter.tab">
            <Newspaper className="h-4 w-4 mr-2" />
            मेरी खबरें
          </TabsTrigger>
        </TabsList>

        {/* Write News Tab */}
        <TabsContent value="write">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-display">नई खबर लिखें</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSubmit}
                className="space-y-5"
                data-ocid="reporter.panel"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="reporter-title">शीर्षक (Title) *</Label>
                  <Input
                    id="reporter-title"
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="खबर का शीर्षक लिखें..."
                    required
                    data-ocid="reporter.input"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reporter-desc">विवरण (Description) *</Label>
                  <Textarea
                    id="reporter-desc"
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="खबर का पूरा विवरण लिखें..."
                    rows={6}
                    required
                    data-ocid="reporter.textarea"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <Label htmlFor="reporter-source-name">स्रोत का नाम</Label>
                    <Input
                      id="reporter-source-name"
                      value={form.sourceName}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          sourceName: e.target.value,
                        }))
                      }
                      placeholder="POWER NEWS 24 BHARAT"
                      data-ocid="reporter.input"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="reporter-source-url">स्रोत URL</Label>
                    <Input
                      id="reporter-source-url"
                      type="url"
                      value={form.sourceUrl}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          sourceUrl: e.target.value,
                        }))
                      }
                      placeholder="https://..."
                      data-ocid="reporter.input"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>श्रेणी (Category)</Label>
                    <Select
                      value={form.category}
                      onValueChange={(v) =>
                        setForm((prev) => ({ ...prev, category: v }))
                      }
                    >
                      <SelectTrigger data-ocid="reporter.select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>फोटो / Image</Label>
                    <div className="flex gap-2">
                      <Input
                        value={imagePreview ? "(फाइल चुनी गई)" : form.imageUrl}
                        onChange={(e) => {
                          setForm((prev) => ({
                            ...prev,
                            imageUrl: e.target.value,
                          }));
                          setImagePreview("");
                        }}
                        placeholder="https://example.com/image.jpg"
                        readOnly={!!imagePreview}
                        className="flex-1"
                        data-ocid="reporter.input"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        data-ocid="reporter.upload_button"
                      >
                        <Upload className="h-4 w-4" />
                      </Button>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageFile}
                    />
                    {imagePreview && (
                      <div className="mt-2 relative w-full aspect-video overflow-hidden rounded-lg border border-border">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          className="absolute top-2 right-2 bg-news-red text-white rounded-full w-6 h-6 flex items-center justify-center text-sm"
                          onClick={() => {
                            setImagePreview("");
                            setForm((prev) => ({ ...prev, imageUrl: "" }));
                          }}
                        >
                          ×
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="reporter-breaking"
                    checked={form.isBreakingNews}
                    onCheckedChange={(checked) =>
                      setForm((prev) => ({
                        ...prev,
                        isBreakingNews: !!checked,
                      }))
                    }
                    data-ocid="reporter.checkbox"
                  />
                  <Label htmlFor="reporter-breaking" className="cursor-pointer">
                    Breaking News
                  </Label>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-news-red hover:bg-news-red/90 text-white"
                  disabled={submitArticle.isPending}
                  data-ocid="reporter.submit_button"
                >
                  {submitArticle.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      प्रकाशित हो रहा है...
                    </>
                  ) : (
                    "खबर प्रकाशित करें"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* My Articles Tab */}
        <TabsContent value="my-articles">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-display">मेरी खबरें</CardTitle>
            </CardHeader>
            <CardContent>
              {myArticles.length === 0 ? (
                <div
                  className="text-center py-12 text-muted-foreground"
                  data-ocid="reporter.empty_state"
                >
                  <FileImage className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">अभी तक कोई खबर नहीं</p>
                  <p className="text-sm mt-1">
                    &quot;खबर लिखें&quot; टैब से पहली खबर लिखें।
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myArticles.map((article, i) => (
                    <div
                      key={article.title}
                      className="flex gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors"
                      data-ocid={`reporter.item.${i + 1}`}
                    >
                      {article.imageUrl && (
                        <div className="w-16 h-12 shrink-0 rounded overflow-hidden bg-muted">
                          <img
                            src={article.imageUrl}
                            alt={article.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display =
                                "none";
                            }}
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm line-clamp-1">
                          {article.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs py-0">
                            {article.category}
                          </Badge>
                          {article.isBreakingNews && (
                            <Badge className="bg-news-red text-white text-xs py-0">
                              Breaking
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground">
                            ❤️ {article.likes.toString()}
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
