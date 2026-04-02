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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { Principal } from "@dfinity/principal";
import { useNavigate } from "@tanstack/react-router";
import {
  BarChart3,
  CheckCircle,
  Loader2,
  LogOut,
  Newspaper,
  PenLine,
  Shield,
  Trash2,
  Upload,
  Users,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAppContext } from "../context/AppContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  ApprovalStatus,
  useDeleteArticle,
  useLatestArticles,
  useListApprovals,
  useSetApproval,
  useSubmitArticle,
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

const emptyForm = {
  title: "",
  description: "",
  sourceUrl: "",
  sourceName: "",
  imageUrl: "",
  category: "Local",
  isBreakingNews: false,
};

export default function AdminPage() {
  const { isAdmin, isLoading } = useAppContext();
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();

  const localAdmin = localStorage.getItem("adminLoggedIn") === "true";

  const { data: approvals, isLoading: approvalsLoading } = useListApprovals();
  const { data: articles, isLoading: articlesLoading } =
    useLatestArticles(100n);
  const setApproval = useSetApproval();
  const deleteArticle = useDeleteArticle();
  const submitArticle = useSubmitArticle();

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [imagePreview, setImagePreview] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isLoading && !isAdmin && !localAdmin) {
      navigate({ to: "/admin-login" });
    }
  }, [isAdmin, isLoading, localAdmin, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn");
    navigate({ to: "/admin-login" });
  };

  const handleApproval = async (user: Principal, status: ApprovalStatus) => {
    const key = user.toString();
    setApprovingId(key);
    try {
      await setApproval.mutateAsync({ user, status });
      toast.success(
        status === ApprovalStatus.approved ? "Approved!" : "Rejected.",
      );
    } catch {
      toast.error("Action failed.");
    } finally {
      setApprovingId(null);
    }
  };

  const handleDelete = async (title: string) => {
    setDeletingId(title);
    try {
      await deleteArticle.mutateAsync(title);
      toast.success("Article deleted.");
    } catch {
      toast.error("Delete failed.");
    } finally {
      setDeletingId(null);
    }
  };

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

  const handlePostNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      toast.error("Title and description are required.");
      return;
    }
    const principal = identity?.getPrincipal();
    try {
      await submitArticle.mutateAsync({
        title: form.title,
        description: form.description,
        sourceUrl: form.sourceUrl || window.location.origin,
        sourceName: form.sourceName || "Admin - POWER NEWS 24 BHARAT",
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

  const pending =
    approvals?.filter((a) => a.status === ApprovalStatus.pending) ?? [];
  const approved =
    approvals?.filter((a) => a.status === ApprovalStatus.approved) ?? [];

  const categoryCounts: Record<string, number> = {};
  if (articles) {
    for (const article of articles) {
      categoryCounts[article.category] =
        (categoryCounts[article.category] ?? 0) + 1;
    }
  }

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center py-20"
        data-ocid="admin.loading_state"
      >
        <Loader2 className="h-8 w-8 animate-spin text-navy" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-navy flex items-center justify-center">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">
              Admin Panel
            </h1>
            <p className="text-muted-foreground text-sm">
              POWER NEWS 24 BHARAT — Full Control
            </p>
          </div>
        </div>
        {localAdmin && (
          <Button
            variant="outline"
            size="sm"
            className="border-news-red text-news-red hover:bg-news-red hover:text-white"
            onClick={handleLogout}
            data-ocid="admin.secondary_button"
          >
            <LogOut className="h-4 w-4 mr-1" />
            Logout
          </Button>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="shadow-card">
          <CardContent className="pt-4">
            <p className="text-2xl font-bold">{pending.length}</p>
            <p className="text-xs text-muted-foreground">Pending Approvals</p>
          </CardContent>
        </Card>
        <Card className="shadow-card">
          <CardContent className="pt-4">
            <p className="text-2xl font-bold">{approved.length}</p>
            <p className="text-xs text-muted-foreground">Active Partners</p>
          </CardContent>
        </Card>
        <Card className="shadow-card">
          <CardContent className="pt-4">
            <p className="text-2xl font-bold">{articles?.length ?? 0}</p>
            <p className="text-xs text-muted-foreground">Total Articles</p>
          </CardContent>
        </Card>
        <Card className="shadow-card">
          <CardContent className="pt-4">
            <p className="text-2xl font-bold">
              {articles?.filter((a) => a.isBreakingNews).length ?? 0}
            </p>
            <p className="text-xs text-muted-foreground">Breaking News</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="approvals" data-ocid="admin.tab">
        <TabsList className="mb-6 flex-wrap h-auto gap-1">
          <TabsTrigger value="approvals" data-ocid="admin.tab">
            <Users className="h-4 w-4 mr-2" />
            Affiliates
          </TabsTrigger>
          <TabsTrigger value="reporters" data-ocid="admin.tab">
            <PenLine className="h-4 w-4 mr-2" />
            Reporters
          </TabsTrigger>
          <TabsTrigger value="post-news" data-ocid="admin.tab">
            <Newspaper className="h-4 w-4 mr-2" />
            खबर लिखें
          </TabsTrigger>
          <TabsTrigger value="news" data-ocid="admin.tab">
            <Newspaper className="h-4 w-4 mr-2" />
            Manage News
          </TabsTrigger>
          <TabsTrigger value="analytics" data-ocid="admin.tab">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* Affiliates approvals */}
        <TabsContent value="approvals">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-display">Affiliate Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {approvalsLoading ? (
                <div className="space-y-2" data-ocid="admin.loading_state">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12" />
                  ))}
                </div>
              ) : (approvals ?? []).length === 0 ? (
                <div
                  className="text-center py-8 text-muted-foreground"
                  data-ocid="admin.empty_state"
                >
                  <Users className="h-10 w-10 mx-auto mb-2 opacity-40" />
                  <p>No approval requests yet.</p>
                </div>
              ) : (
                <Table data-ocid="admin.table">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Principal</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(approvals ?? []).map((info, i) => {
                      const isProcessing =
                        approvingId === info.principal.toString();
                      return (
                        <TableRow
                          key={info.principal.toString()}
                          data-ocid={`admin.row.${i + 1}`}
                        >
                          <TableCell className="font-mono text-xs">
                            {info.principal.toString().slice(0, 16)}...
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                info.status === ApprovalStatus.approved
                                  ? "border-green-400 text-green-600"
                                  : info.status === ApprovalStatus.rejected
                                    ? "border-news-red text-news-red"
                                    : "border-amber-400 text-amber-600"
                              }
                            >
                              {info.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-green-400 text-green-600 hover:bg-green-50 text-xs"
                                disabled={
                                  isProcessing ||
                                  info.status === ApprovalStatus.approved
                                }
                                onClick={() =>
                                  handleApproval(
                                    info.principal,
                                    ApprovalStatus.approved,
                                  )
                                }
                                data-ocid={`admin.confirm_button.${i + 1}`}
                              >
                                {isProcessing ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                )}
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-news-red text-news-red hover:bg-red-50 text-xs"
                                disabled={
                                  isProcessing ||
                                  info.status === ApprovalStatus.rejected
                                }
                                onClick={() =>
                                  handleApproval(
                                    info.principal,
                                    ApprovalStatus.rejected,
                                  )
                                }
                                data-ocid={`admin.cancel_button.${i + 1}`}
                              >
                                <XCircle className="h-3 w-3 mr-1" />
                                Reject
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reporters approvals */}
        <TabsContent value="reporters">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-display">Reporter Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {approvalsLoading ? (
                <div className="space-y-2" data-ocid="admin.loading_state">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12" />
                  ))}
                </div>
              ) : pending.length === 0 ? (
                <div
                  className="text-center py-8 text-muted-foreground"
                  data-ocid="admin.empty_state"
                >
                  <PenLine className="h-10 w-10 mx-auto mb-2 opacity-40" />
                  <p>No pending reporter requests.</p>
                  <p className="text-xs mt-1">
                    Reporters जब /login से signup करेंगे, यहाँ दिखेंगे।
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground mb-4">
                    ये सभी pending approval requests हैं।
                  </p>
                  <Table data-ocid="admin.table">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Principal</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pending.map((info, i) => {
                        const isProcessing =
                          approvingId === info.principal.toString();
                        return (
                          <TableRow
                            key={info.principal.toString()}
                            data-ocid={`admin.row.${i + 1}`}
                          >
                            <TableCell className="font-mono text-xs">
                              {info.principal.toString().slice(0, 16)}...
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className="border-amber-400 text-amber-600"
                              >
                                {info.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-green-400 text-green-600 hover:bg-green-50 text-xs"
                                  disabled={isProcessing}
                                  onClick={() =>
                                    handleApproval(
                                      info.principal,
                                      ApprovalStatus.approved,
                                    )
                                  }
                                  data-ocid={`admin.confirm_button.${i + 1}`}
                                >
                                  {isProcessing ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                  )}
                                  Approve Reporter
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-news-red text-news-red hover:bg-red-50 text-xs"
                                  disabled={isProcessing}
                                  onClick={() =>
                                    handleApproval(
                                      info.principal,
                                      ApprovalStatus.rejected,
                                    )
                                  }
                                  data-ocid={`admin.cancel_button.${i + 1}`}
                                >
                                  <XCircle className="h-3 w-3 mr-1" />
                                  Reject
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Post News Tab (Admin as Reporter) */}
        <TabsContent value="post-news">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-display">नई खबर लिखें</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handlePostNews}
                className="space-y-5"
                data-ocid="admin.panel"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="admin-title">शीर्षक (Title) *</Label>
                  <Input
                    id="admin-title"
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="खबर का शीर्षक लिखें..."
                    required
                    data-ocid="admin.input"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="admin-desc">विवरण (Description) *</Label>
                  <Textarea
                    id="admin-desc"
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
                    data-ocid="admin.textarea"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <Label htmlFor="admin-source-name">स्रोत का नाम</Label>
                    <Input
                      id="admin-source-name"
                      value={form.sourceName}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          sourceName: e.target.value,
                        }))
                      }
                      placeholder="POWER NEWS 24 BHARAT"
                      data-ocid="admin.input"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="admin-source-url">स्रोत URL</Label>
                    <Input
                      id="admin-source-url"
                      type="url"
                      value={form.sourceUrl}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          sourceUrl: e.target.value,
                        }))
                      }
                      placeholder="https://..."
                      data-ocid="admin.input"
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
                      <SelectTrigger data-ocid="admin.select">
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
                        data-ocid="admin.input"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        data-ocid="admin.upload_button"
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
                    id="admin-breaking"
                    checked={form.isBreakingNews}
                    onCheckedChange={(checked) =>
                      setForm((prev) => ({
                        ...prev,
                        isBreakingNews: !!checked,
                      }))
                    }
                    data-ocid="admin.checkbox"
                  />
                  <Label htmlFor="admin-breaking" className="cursor-pointer">
                    Breaking News
                  </Label>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-news-red hover:bg-news-red/90 text-white"
                  disabled={submitArticle.isPending}
                  data-ocid="admin.submit_button"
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

        {/* News Management */}
        <TabsContent value="news">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-display">All Articles</CardTitle>
            </CardHeader>
            <CardContent>
              {articlesLoading ? (
                <div className="space-y-2" data-ocid="admin.loading_state">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12" />
                  ))}
                </div>
              ) : (articles ?? []).length === 0 ? (
                <div
                  className="text-center py-8 text-muted-foreground"
                  data-ocid="admin.empty_state"
                >
                  <Newspaper className="h-10 w-10 mx-auto mb-2 opacity-40" />
                  <p>No articles yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table data-ocid="admin.table">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead>Likes</TableHead>
                        <TableHead>Breaking</TableHead>
                        <TableHead className="text-right">Delete</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(articles ?? []).map((article, i) => (
                        <TableRow
                          key={article.title}
                          data-ocid={`admin.row.${i + 1}`}
                        >
                          <TableCell className="max-w-xs">
                            <p className="font-medium text-sm line-clamp-1">
                              {article.title}
                            </p>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {article.category}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {article.sourceName}
                          </TableCell>
                          <TableCell className="text-sm">
                            {article.likes.toString()}
                          </TableCell>
                          <TableCell>
                            {article.isBreakingNews && (
                              <Badge className="bg-news-red text-white text-xs">
                                Breaking
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-news-red hover:bg-news-red/10 h-7 w-7 p-0"
                              onClick={() => handleDelete(article.title)}
                              disabled={deletingId === article.title}
                              data-ocid={`admin.delete_button.${i + 1}`}
                            >
                              {deletingId === article.title ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics */}
        <TabsContent value="analytics">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-display">
                Articles by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              {articlesLoading ? (
                <div className="space-y-2" data-ocid="admin.loading_state">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-8" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {Object.entries(categoryCounts)
                    .sort((a, b) => b[1] - a[1])
                    .map(([cat, count]) => {
                      const total = articles?.length ?? 1;
                      const pct = Math.round((count / total) * 100);
                      return (
                        <div key={cat}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium">{cat}</span>
                            <span className="text-muted-foreground">
                              {count} articles ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-navy rounded-full transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  {Object.keys(categoryCounts).length === 0 && (
                    <div
                      className="text-center py-8 text-muted-foreground"
                      data-ocid="admin.empty_state"
                    >
                      <BarChart3 className="h-10 w-10 mx-auto mb-2 opacity-40" />
                      <p>No data yet.</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
