"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { routeForUser } from "@/lib/auth-routes";
import { DEMO_CREDENTIALS } from "@/lib/auth-users";

export default function SignInPage() {
  const router = useRouter();
  const { login, isAuthenticated, currentUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    router.replace(routeForUser(currentUser));
  }, [isAuthenticated, currentUser, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error ?? "Unable to sign in.");
    }
  }

  async function quickLogin(kind: "student" | "adviser") {
    const creds = DEMO_CREDENTIALS[kind];
    setEmail(creds.email);
    setPassword(creds.password);
    setSubmitting(true);
    const result = await login(creds.email, creds.password);
    setSubmitting(false);
    if (!result.ok) setError(result.error ?? "Unable to sign in.");
  }

  return (
    <div className="space-y-4">
      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-lg">Sign in</CardTitle>
          <CardDescription>
            Welcome back! Sign in to continue tracking your workload and stress.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="signin-email">Email</Label>
              <Input
                id="signin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@school.edu.ph"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="signin-password">Password</Label>
              <Input
                id="signin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            {error ? <p className="text-sm text-rose-600">{error}</p> : null}
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                Or try a demo account
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              disabled={submitting}
              onClick={() => quickLogin("student")}
            >
              Demo Student
            </Button>
            <Button
              variant="outline"
              disabled={submitting}
              onClick={() => quickLogin("adviser")}
            >
              Demo Adviser
            </Button>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-medium text-primary hover:underline">
              Sign up
            </Link>
          </p>
        </CardContent>
      </Card>

      <Card className="border-dashed bg-muted/30">
        <CardContent className="space-y-1 px-5 py-4 text-xs text-muted-foreground">
          <p className="font-semibold text-foreground">Demo credentials</p>
          <p>
            Student: {DEMO_CREDENTIALS.student.email} / {DEMO_CREDENTIALS.student.password}
          </p>
          <p>
            Adviser: {DEMO_CREDENTIALS.adviser.email} / {DEMO_CREDENTIALS.adviser.password}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
