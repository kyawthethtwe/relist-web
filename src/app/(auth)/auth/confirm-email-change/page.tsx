"use client";

import AuthLayout from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api-error";
import { useConfirmEmailChange } from "@/services/queries/authQueries";
import { useUserStore } from "@/services/stores/user";
import { CheckCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ConfirmEmailChangePage() {
  const token = useSearchParams().get("token");
  const { user } = useUserStore();
  const { mutate, isPending, isSuccess, isError, error, data } = useConfirmEmailChange();

  if (!token) {
    return (
      <AuthLayout
        title="Invalid link"
        subtitle="This confirmation link is missing its token."
        backTo={{ label: "Back to sign in", href: "/auth/login" }}
      >
        <p className="text-center text-sm text-ink-soft">
          Open the link from the email again, or start the change over from your account settings.
        </p>
      </AuthLayout>
    );
  }

  if (isSuccess) {
    return (
      <AuthLayout
        title="Email updated"
        subtitle="Your account now uses its new address."
        backTo={{ label: "Back to Relist", href: "/" }}
      >
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 text-center">
          <CheckCircle className="mx-auto mb-5 h-16 w-16 text-emerald-600" />
          <p className="mb-6 text-base leading-relaxed text-ink-soft">
            From now on, sign in with <span className="font-semibold text-ink">{data.email}</span>.
          </p>
          <Button asChild className="h-11 w-full">
            <Link href={user ? "/dashboard/settings" : "/auth/login"}>
              {user ? "Go to your account" : "Sign in"}
            </Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  // Unlike email verification, this waits for a click. Some mail providers
  // open links to scan them; if a mistyped address belonged to someone else,
  // a scan alone would move the account to their inbox.
  return (
    <AuthLayout
      title="Confirm your new email"
      subtitle="Move your Relist account to the address this link was sent to."
      backTo={{ label: "Back to Relist", href: "/" }}
    >
      {isError && (
        <div
          className="mb-6 rounded-lg border border-danger-line bg-white p-4 text-sm text-danger"
          role="alert"
        >
          <p className="font-semibold">
            {getApiErrorMessage(error, "Something went wrong. Please try again.")}
          </p>
          <p className="mt-1 text-ink-soft">
            Your sign-in email hasn&apos;t changed. You can start over from your account settings.
          </p>
        </div>
      )}
      <Button
        className="h-11 w-full text-base font-medium"
        disabled={isPending}
        onClick={() => mutate(token)}
        type="button"
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Confirming...
          </>
        ) : (
          "Confirm email change"
        )}
      </Button>
      <p className="mt-4 text-center text-sm text-ink-soft">
        Didn&apos;t ask for this? Ignore it and nothing changes.
      </p>
    </AuthLayout>
  );
}

export default function ConfirmEmailChange() {
  return (
    <Suspense
      fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}
    >
      <ConfirmEmailChangePage />
    </Suspense>
  );
}
