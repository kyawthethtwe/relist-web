"use client";

import AuthLayout from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/password-input";
import { resetPasswordSchema, type ResetPasswordFormData } from "@/lib/auth-schema";
import { useResetPassword } from "@/services/queries/authQueries";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useForm } from "react-hook-form";

function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mutateAsync, isPending } = useResetPassword();
  const token = searchParams.get("token");
  const email = searchParams.get("email");
  const hasValidParams = Boolean(token && email);

  const form = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(data: ResetPasswordFormData) {
    try {
      if (!token || !email) return;
      await mutateAsync({
        email,
        token,
        newPassword: data.password,
      });

      // Redirect to login page with success message
      router.push("/auth/login?reset=success");
    } catch (error) {
      console.error("Reset password error:", error);
    }
  }

  if (!hasValidParams) {
    return (
      <AuthLayout
        title="Invalid reset link"
        subtitle="This password reset link is invalid or missing required information."
        backTo={{
          label: "Back to sign in",
          href: "/auth/login",
        }}
      >
        <div className="rounded-xl border border-l-4 border-line border-l-lime bg-white p-6 text-center">
          <p className="mb-5 text-sm text-ink-soft">
            Please request a new password reset link and try again.
          </p>
          <Button asChild className="h-11 w-full">
            <Link href="/auth/forgot-password">Request new reset link</Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Set new password"
      subtitle="Create a strong new password for your Relist account."
      backTo={{
        label: "Back to sign in",
        href: "/auth/login",
      }}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-medium">New Password</FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="h-11 text-base"
                    {...field}
                    disabled={isPending}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-medium">Confirm New Password</FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="h-11 text-base"
                    {...field}
                    disabled={isPending}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <div className="mt-4 rounded-lg border border-l-4 border-line border-l-lime bg-paper p-4">
            <p className="mb-2 text-sm font-semibold text-ink">Your password must include:</p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-ink-soft">
              <li>At least 8 characters</li>
              <li>At least one uppercase letter</li>
              <li>At least one lowercase letter</li>
              <li>At least one number</li>
              <li>At least one special character</li>
            </ul>
          </div>

          <Button
            type="submit"
            className="mt-8 h-11 w-full text-base font-medium"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Resetting password...
              </>
            ) : (
              "Reset password"
            )}
          </Button>
        </form>
      </Form>
    </AuthLayout>
  );
}

export default function ResetPassword() {
  return (
    <Suspense
      fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}
    >
      <ResetPasswordPage />
    </Suspense>
  );
}
