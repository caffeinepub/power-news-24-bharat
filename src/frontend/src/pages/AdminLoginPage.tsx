import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Lock, Shield, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Small delay for UX
    await new Promise((r) => setTimeout(r, 600));
    if (username === "admin" && password === "504560@AUC") {
      localStorage.setItem("adminLoggedIn", "true");
      toast.success("Welcome, Admin!");
      navigate({ to: "/admin" });
    } else {
      toast.error("Invalid credentials. Please try again.");
    }
    setIsLoading(false);
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#f4f6fa" }}
    >
      {/* Top bar */}
      <div
        className="w-full py-4 px-6 flex items-center gap-3"
        style={{ background: "#1a237e" }}
      >
        <div className="flex flex-col leading-tight">
          <span className="font-display font-bold text-xl md:text-2xl tracking-tight text-white">
            POWER NEWS
          </span>
          <span className="font-display font-bold text-base md:text-lg tracking-widest text-news-red">
            24 BHARAT
          </span>
        </div>
      </div>

      {/* Login card */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div
            className="rounded-2xl shadow-2xl overflow-hidden"
            style={{ background: "white" }}
          >
            {/* Card header */}
            <div
              className="px-8 py-8 flex flex-col items-center"
              style={{ background: "#1a237e" }}
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                style={{ background: "rgba(255,255,255,0.12)" }}
              >
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white text-center mb-1">
                Admin Login
              </h1>
              <p className="text-white/70 text-sm text-center">
                POWER NEWS 24 BHARAT — Admin Panel
              </p>
            </div>

            {/* Red accent bar */}
            <div className="h-1 w-full bg-news-red" />

            {/* Form */}
            <form onSubmit={handleSubmit} className="px-8 py-8 space-y-6">
              <div className="space-y-2">
                <Label
                  htmlFor="username"
                  className="text-sm font-semibold"
                  style={{ color: "#1a237e" }}
                >
                  Username (ID)
                </Label>
                <div className="relative">
                  <User
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                    style={{ color: "#1a237e" }}
                  />
                  <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter admin ID"
                    className="pl-10 border-2 focus-visible:ring-0"
                    style={{ borderColor: "#c5cae9" }}
                    required
                    autoComplete="username"
                    data-ocid="admin_login.input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="password"
                  className="text-sm font-semibold"
                  style={{ color: "#1a237e" }}
                >
                  Password
                </Label>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                    style={{ color: "#1a237e" }}
                  />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="pl-10 pr-10 border-2 focus-visible:ring-0"
                    style={{ borderColor: "#c5cae9" }}
                    required
                    autoComplete="current-password"
                    data-ocid="admin_login.input"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    data-ocid="admin_login.toggle"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full py-6 text-base font-bold text-white rounded-xl transition-all"
                style={{ background: "#1a237e" }}
                disabled={isLoading}
                data-ocid="admin_login.submit_button"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Logging in...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    Login to Admin Panel
                  </span>
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
