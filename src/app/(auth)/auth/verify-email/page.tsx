"use client";

import AuthLayout from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api-error";
import { useVerifyEmail } from "@/services/queries/authQueries";
import { useUserStore } from "@/services/stores/user";
import { CheckCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";

function VerifyEmailPage() {
  const token = useSearchParams().get("token");
  const { user } = useUserStore();
  const { mutate, isPending, isSuccess, isError, error } = useVerifyEmail();
  // Links are single-use, and StrictMode runs effects twice in development: a
  // second request would fail and replace the success with "already used"
  const sentFor = useRef<string | null>(null);

  // Verifying on arrival is safe even if a mail scanner opens the link first:
  // it only marks the address as reachable, which a scanner at that inbox proves
  useEffect(() => {
    if (!token || sentFor.current === token) return;
    sentFor.current = token;
    mutate(token);
  }, [token, mutate]);

  const continueHref = user ? "/dashboard/settings" : "/auth/login";
  const continueLabel = user ? "Go to your account" : "Sign in";

  if (!token) {
    return (
      <AuthLayout
        title="Invalid link"
        subtitle="This verification link is missing its token."
        backTo={{ label: "Back to sign in", href: "/auth/login" }}
      >
        <p className="text-center text-sm text-ink-soft">
          Open the link from the email again, or request a new one from the banner in your
          dashboard.
        </p>
      </AuthLayout>
    );
  }

  if (isSuccess) {
    return (
      <AuthLayout
        title="Email verified"
        subtitle="Thanks for confirming your email address."
        backTo={{ label: "Back to Relist", href: "/" }}
      >
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 text-center">
          <CheckCircle className="mx-auto mb-5 h-16 w-16 text-emerald-600" />
          <p className="mb-6 text-base leading-relaxed text-ink-soft">
            Your address is confirmed. There&apos;s nothing else you need to do.
          </p>
          <Button asChild className="h-11 w-full">
            <Link href={continueHref}>{continueLabel}</Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  if (isError) {
    return (
      <AuthLayout
        title="Couldn't verify"
        subtitle={getApiErrorMessage(error, "Something went wrong. Please try again.")}
        backTo={{ label: "Back to Relist", href: "/" }}
      >
        <div className="rounded-xl border border-l-4 border-line border-l-lime bg-white p-6 text-center">
          <p className="mb-5 text-sm text-ink-soft">
            Links work once and expire after 24 hours. If you&apos;ve already verified, you&apos;re
            all set; otherwise send yourself a new link from your dashboard.
          </p>
          <Button asChild className="h-11 w-full">
            <Link href={user ? "/dashboard" : "/auth/login"}>
              {user ? "Go to your dashboard" : "Sign in"}
            </Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Verifying your email" subtitle="This only takes a moment.">
      <div className="flex justify-center py-6" aria-live="polite">
        <Loader2 className="h-8 w-8 animate-spin text-ink-soft" />
        <span className="sr-only">{isPending ? "Verifying…" : "Starting…"}</span>
      </div>
    </AuthLayout>
  );
}

export default function VerifyEmail() {
  return (
    <Suspense
      fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}
    >
      <VerifyEmailPage />
    </Suspense>
  );
}
