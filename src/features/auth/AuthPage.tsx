import { FormEvent, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Shield } from "lucide-react";
import { SignIn, SignUp } from "@clerk/clerk-react";
import { useAuth } from "../../app/providers";
import { sanitizeRedirectTarget } from "../../shared/utils/authRedirects";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../components/ui/card";

type AuthPageProps = {
  mode: "login" | "signup";
};

export function AuthPage({ mode }: AuthPageProps) {
  const { isAuthenticated, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const from = sanitizeRedirectTarget((location.state as { from?: { pathname?: string } } | null)?.from?.pathname);

  const isClerkActive = Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
  const baseUrl = import.meta.env.BASE_URL || "/";
  const clerkRedirectUrl = `${baseUrl}learn/courses/fme`;

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");
    const fullName = String(data.get("fullName") ?? "OpenEd learner");

    try {
      if (mode === "signup") {
        await signUp(email, password, fullName);
      } else {
        await signIn(email, password);
      }
      navigate(from, { replace: true });
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Auth failed");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="h-16 border-b bg-background px-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center shadow-sm">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-bold tracking-tight text-foreground">Frontier Evaluation Lab</span>
          <span className="text-[11px] text-muted-foreground">Frontier Model Evaluation Course</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4">
        {isClerkActive ? (
          mode === "login" ? (
            <SignIn
              routing="hash"
              fallbackRedirectUrl={clerkRedirectUrl}
              signUpUrl={`${baseUrl}signup`}
            />
          ) : (
            <SignUp
              routing="hash"
              fallbackRedirectUrl={clerkRedirectUrl}
              signInUrl={`${baseUrl}login`}
            />
          )
        ) : (
          <Card className="w-full max-w-sm">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold">{mode === "login" ? "Welcome back" : "Create account"}</CardTitle>
              <CardDescription>
                {mode === "login"
                  ? "Sign in to access the Frontier Model Evaluation course"
                  : "Sign up to save your course progress locally"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "signup" && (
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input id="fullName" name="fullName" placeholder="Your name" required />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" placeholder="you@example.com" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" name="password" type="password" placeholder="At least 8 characters" required />
                </div>
                {error && <p className="text-sm font-medium text-destructive">{error}</p>}
                <Button type="submit" className="w-full">
                  {mode === "login" ? "Log in" : "Sign up"}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="flex flex-col items-center gap-2">
              {mode === "login" ? (
                <p className="text-sm text-muted-foreground">
                  Don't have an account?{" "}
                  <Link to="/signup" className="text-primary hover:underline">
                    Sign up
                  </Link>
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <Link to="/login" className="text-primary hover:underline">
                    Log in
                  </Link>
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Progress stays in your browser's local storage.
              </p>
            </CardFooter>
          </Card>
        )}
      </main>
    </div>
  );
}
