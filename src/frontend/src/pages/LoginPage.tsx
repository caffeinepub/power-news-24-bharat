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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle, Clock, LogIn, Newspaper, PenLine } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAppContext } from "../context/AppContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useRequestApproval, useSetRssFeed } from "../hooks/useQueries";

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();
  const { isLoggedIn, isApproved, isAdmin, refreshUserState } = useAppContext();
  const navigate = useNavigate();
  const requestApproval = useRequestApproval();
  const setRssFeed = useSetRssFeed();

  const [affiliateForm, setAffiliateForm] = useState({
    name: "",
    websiteName: "",
    websiteUrl: "",
    rssFeedUrl: "",
    email: "",
    mobile: "",
  });
  const [reporterForm, setReporterForm] = useState({
    name: "",
    email: "",
    mobile: "",
  });
  const [affiliateSubmitted, setAffiliateSubmitted] = useState(false);
  const [reporterSubmitted, setReporterSubmitted] = useState(false);

  useEffect(() => {
    if (isAdmin) navigate({ to: "/admin" });
    else if (isApproved) navigate({ to: "/dashboard" });
  }, [isAdmin, isApproved, navigate]);

  const handleAffiliateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAffiliateForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleReporterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setReporterForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAffiliateRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!affiliateForm.rssFeedUrl || !affiliateForm.websiteUrl) {
      toast.error("Website URL and RSS Feed URL are required.");
      return;
    }
    try {
      await Promise.all([
        requestApproval.mutateAsync(),
        setRssFeed.mutateAsync(affiliateForm.rssFeedUrl),
      ]);
      setAffiliateSubmitted(true);
      await refreshUserState();
      toast.success("Registration submitted! Awaiting admin approval.");
    } catch {
      toast.error("Registration failed. Please try again.");
    }
  };

  const handleReporterRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reporterForm.name) {
      toast.error("Name is required.");
      return;
    }
    try {
      await requestApproval.mutateAsync();
      setReporterSubmitted(true);
      await refreshUserState();
      toast.success(
        "Reporter registration submitted! Awaiting admin approval.",
      );
    } catch {
      toast.error("Registration failed. Please try again.");
    }
  };

  const isAffiliateSubmitting =
    requestApproval.isPending || setRssFeed.isPending;

  return (
    <div className="container mx-auto px-4 py-12 max-w-lg">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-navy rounded-full mb-4">
          <Newspaper className="h-8 w-8 text-white" />
        </div>
        <h1 className="font-display text-3xl font-bold text-foreground">
          POWER NEWS 24 BHARAT
        </h1>
        <p className="text-muted-foreground mt-2">Partner Portal</p>
      </div>

      {!isLoggedIn ? (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="font-display text-xl">
              Login to Continue
            </CardTitle>
            <CardDescription>
              Use Internet Identity to securely access the portal.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              className="w-full bg-navy hover:bg-navy/90 text-white"
              onClick={login}
              disabled={isLoggingIn}
              data-ocid="login.primary_button"
            >
              <LogIn className="h-4 w-4 mr-2" />
              {isLoggingIn
                ? "Connecting to Internet Identity..."
                : "Login with Internet Identity"}
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              Secure, decentralized login — no password required.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="affiliate" data-ocid="login.tab">
          <TabsList className="w-full mb-6">
            <TabsTrigger
              value="affiliate"
              className="flex-1"
              data-ocid="login.tab"
            >
              <Newspaper className="h-4 w-4 mr-2" />
              Affiliate Partner
            </TabsTrigger>
            <TabsTrigger
              value="reporter"
              className="flex-1"
              data-ocid="login.tab"
            >
              <PenLine className="h-4 w-4 mr-2" />
              Reporter
            </TabsTrigger>
          </TabsList>

          {/* Affiliate Tab */}
          <TabsContent value="affiliate">
            {affiliateSubmitted ? (
              <Card className="shadow-card border-green-200">
                <CardContent className="pt-6 text-center">
                  <Clock className="h-12 w-12 text-amber-500 mx-auto mb-3" />
                  <h2 className="font-display text-xl font-bold mb-2">
                    Registration Submitted!
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Your affiliate registration is pending admin approval.
                  </p>
                </CardContent>
              </Card>
            ) : isApproved ? (
              <Card className="shadow-card border-green-200">
                <CardContent className="pt-6 text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                  <h2 className="font-display text-xl font-bold mb-2">
                    You're Approved!
                  </h2>
                  <p className="text-muted-foreground text-sm mb-4">
                    Your affiliate account is active.
                  </p>
                  <Button
                    className="bg-navy hover:bg-navy/90 text-white"
                    onClick={() => navigate({ to: "/dashboard" })}
                    data-ocid="login.primary_button"
                  >
                    Go to Dashboard
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="font-display text-xl">
                    Affiliate Registration
                  </CardTitle>
                  <CardDescription>
                    Register your news portal to start sharing news.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={handleAffiliateRegister}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="name">Your Name</Label>
                        <Input
                          id="name"
                          name="name"
                          value={affiliateForm.name}
                          onChange={handleAffiliateChange}
                          placeholder="Rajesh Kumar"
                          required
                          data-ocid="register.input"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="websiteName">Website Name</Label>
                        <Input
                          id="websiteName"
                          name="websiteName"
                          value={affiliateForm.websiteName}
                          onChange={handleAffiliateChange}
                          placeholder="Daily Samachar"
                          required
                          data-ocid="register.input"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="websiteUrl">Website URL *</Label>
                      <Input
                        id="websiteUrl"
                        name="websiteUrl"
                        type="url"
                        value={affiliateForm.websiteUrl}
                        onChange={handleAffiliateChange}
                        placeholder="https://yourwebsite.com"
                        required
                        data-ocid="register.input"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="rssFeedUrl">RSS Feed URL *</Label>
                      <Input
                        id="rssFeedUrl"
                        name="rssFeedUrl"
                        type="url"
                        value={affiliateForm.rssFeedUrl}
                        onChange={handleAffiliateChange}
                        placeholder="https://yourwebsite.com/feed"
                        required
                        data-ocid="register.input"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={affiliateForm.email}
                          onChange={handleAffiliateChange}
                          placeholder="email@example.com"
                          data-ocid="register.input"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="mobile">Mobile</Label>
                        <Input
                          id="mobile"
                          name="mobile"
                          type="tel"
                          value={affiliateForm.mobile}
                          onChange={handleAffiliateChange}
                          placeholder="+91 98765 43210"
                          data-ocid="register.input"
                        />
                      </div>
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-news-red hover:bg-news-red/90 text-white"
                      disabled={isAffiliateSubmitting}
                      data-ocid="register.submit_button"
                    >
                      {isAffiliateSubmitting
                        ? "Submitting..."
                        : "Submit Registration"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Reporter Tab */}
          <TabsContent value="reporter">
            {reporterSubmitted ? (
              <Card className="shadow-card border-amber-200">
                <CardContent className="pt-6 text-center">
                  <Clock className="h-12 w-12 text-amber-500 mx-auto mb-3" />
                  <h2 className="font-display text-xl font-bold mb-2">
                    Reporter Request Submitted!
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    आपकी reporter registration pending है। Admin approve करेगा।
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="font-display text-xl">
                    Reporter Registration
                  </CardTitle>
                  <CardDescription>
                    Reporter बनें और खबरें प्रकाशित करें। Admin approval required.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleReporterRegister} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="reporter-name">आपका नाम *</Label>
                      <Input
                        id="reporter-name"
                        name="name"
                        value={reporterForm.name}
                        onChange={handleReporterChange}
                        placeholder="Priya Sharma"
                        required
                        data-ocid="reporter_register.input"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="reporter-email">Email</Label>
                      <Input
                        id="reporter-email"
                        name="email"
                        type="email"
                        value={reporterForm.email}
                        onChange={handleReporterChange}
                        placeholder="reporter@example.com"
                        data-ocid="reporter_register.input"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="reporter-mobile">Mobile</Label>
                      <Input
                        id="reporter-mobile"
                        name="mobile"
                        type="tel"
                        value={reporterForm.mobile}
                        onChange={handleReporterChange}
                        placeholder="+91 98765 43210"
                        data-ocid="reporter_register.input"
                      />
                    </div>
                    <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground">
                      <p className="font-medium text-foreground mb-1">
                        📋 नोट:
                      </p>
                      <p>
                        Login Internet Identity से होगा। Form submit करने के बाद
                        Admin आपको approve या reject करेगा।
                      </p>
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-news-red hover:bg-news-red/90 text-white"
                      disabled={requestApproval.isPending}
                      data-ocid="reporter_register.submit_button"
                    >
                      {requestApproval.isPending
                        ? "Submitting..."
                        : "Reporter के लिए Apply करें"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
