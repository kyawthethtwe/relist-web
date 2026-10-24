"use client";

import AuthLayout from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api-error";
import { useVerifyEmail } from "@/services/queries/authQueries";
import { useUserStore } from "@/services/stores/user";
import { CheckCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

type Outcome = { status: "pending" } | { status: "success" } | { status: "error"; error: unknown };

function VerifyEmailPage() {
  const token = useSearchParams().get("token");
  const { user } = useUserStore();
  const { mutateAsync } = useVerifyEmail();
  const [outcome, setOutcome] = useState<Outcome>({ status: "pending" });
  // Links are single-use, and StrictMode runs effects twice in development: a
  // second request would fail and replace the success with "already used"
  const sentFor = useRef<string | null>(null);

  // Verifying on arrival is safe even if a mail scanner opens the link first:
  // it only marks the address as reachable, which a scanner at that inbox proves
  useEffect(() => {
    if (!token || sentFor.current === token) return;
    sentFor.current = token;
    // The outcome is read from the request's own promise, not the hook's
    // isSuccess/isError: StrictMode's re-run unsubscribes the hook while the
    // request is in flight, TanStack Query then detaches it from that
    // mutation, and the page sat on the spinner though the email was verified
    mutateAsync(token).then(
      () => setOutcome({ status: "success" }),
      (error: unknown) => setOutcome({ status: "error", error })
    );
  }, [token, mutateAsync]);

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
          Open the link from the email again, or sign up again with the same email to get a new one.
        </p>
      </AuthLayout>
    );
  }

  if (outcome.status === "success") {
    return (
      <AuthLayout
        title="Your account is ready"
        subtitle="Thanks for confirming your email address."
        backTo={{ label: "Back to Relist", href: "/" }}
      >
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 text-center">
          <CheckCircle className="mx-auto mb-5 h-16 w-16 text-emerald-600" />
          <p className="mb-6 text-base leading-relaxed text-ink-soft">
            Your email is confirmed and your Relist account is created.
          </p>
          <Button asChild className="h-11 w-full">
            <Link href={continueHref}>{continueLabel}</Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  if (outcome.status === "error") {
    return (
      <AuthLayout
        title="Couldn't verify"
        subtitle={getApiErrorMessage(outcome.error, "Something went wrong. Please try again.")}
        backTo={{ label: "Back to Relist", href: "/" }}
      >
        <div className="rounded-xl border border-l-4 border-line border-l-lime bg-white p-6 text-center">
          <p className="mb-5 text-sm text-ink-soft">
            Links work once and expire after 24 hours. If you&apos;ve already finished signing up,
            just sign in; otherwise sign up again with the same email to get a new link.
          </p>
          <Button asChild className="h-11 w-full">
            <Link href={continueHref}>{continueLabel}</Link>
          </Button>
          {!user && (
            <Button asChild className="mt-3 h-11 w-full" variant="outline">
              <Link href="/auth/register">Sign up again</Link>
            </Button>
          )}
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Verifying your email" subtitle="This only takes a moment.">
      <div className="flex justify-center py-6" aria-live="polite">
        <Loader2 className="h-8 w-8 animate-spin text-ink-soft" />
        <span className="sr-only">Verifying…</span>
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
