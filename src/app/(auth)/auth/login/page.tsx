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
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { getApiErrorMessage } from "@/lib/api-error";
import { loginSchema, type LoginFormData } from "@/lib/auth-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import type { DemoRole } from "@/services/api/auths";
import { useDemoLogin, useLogin } from "@/services/queries/authQueries";

// Inlined at build time. The backend has its own switch (DEMO_LOGIN_ENABLED)
// and answers 404 while it's off, so this only decides whether to offer it.
const DEMO_LOGIN_ENABLED = process.env.NEXT_PUBLIC_DEMO_LOGIN === "true";

// The seeded accounts, each landing where its side of the demo starts
const DEMO_ACCOUNTS: Array<{ role: DemoRole; label: string; home: string }> = [
  { role: "buyer", label: "Buyer", home: "/dashboard/purchases" },
  { role: "seller", label: "Seller", home: "/dashboard/sales" },
  { role: "admin", label: "Admin", home: "/admin/transactions" },
];

export default function LoginPage() {
  const router = useRouter();
  const { mutateAsync, isPending } = useLogin();
  const demoLogin = useDemoLogin();
  // Still busy after success: the redirect is a full page load
  const demoBusy = demoLogin.isPending || demoLogin.isSuccess;
  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const serverError = form.formState.errors.root?.message;

  async function onSubmit(data: LoginFormData) {
    try {
      await mutateAsync({ email: data.email, password: data.password });
      // Redirect to dashboard or home page
      router.push("/");
    } catch (error) {
      const message = getApiErrorMessage(error, "Something went wrong. Please try again.");
      // The API's wording for a wrong email or password. It won't say which of
      // the two is wrong, so both fields turn red and one message covers them.
      if (message === "Invalid credentials") {
        form.setError("email", { message: "" });
        form.setError("password", { message: "" });
        form.setError("root", { message: "Incorrect email or password" });
      } else {
        form.setError("root", { message });
      }
    }
  }

  // The error was about the email and password just sent, so it goes once either
  // changes. handleSubmit also clears it on the next attempt.
  function clearServerError() {
    if (form.formState.errors.root) form.clearErrors();
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue buying and selling on Relist."
      backTo={{
        label: "Don't have an account? Sign up",
        href: "/auth/register",
      }}
    >
      {DEMO_LOGIN_ENABLED && (
        <section
          aria-labelledby="demo-login-heading"
          className="mb-8 rounded-[13px] border border-line bg-paper p-4"
        >
          <h2 className="text-sm font-bold text-ink" id="demo-login-heading">
            Try the demo
          </h2>
          <p className="mt-1 text-[13px] leading-[1.45] text-ink-soft">
            Sign in to a seeded account in one click, no password needed.
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map(({ role, label, home }) => (
              <Button
                className="h-10 w-full bg-white text-sm"
                disabled={demoBusy || isPending}
                key={role}
                onClick={() => demoLogin.mutate(role, { onSuccess: () => router.push(home) })}
                type="button"
                variant="outline"
              >
                {demoLogin.isPending && demoLogin.variables === role && (
                  <Loader2 className="animate-spin" />
                )}
                {label}
              </Button>
            ))}
          </div>
        </section>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-medium">Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="your.email@example.com"
                    className="h-11 text-base"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      clearServerError();
                    }}
                    disabled={isPending}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <div className="flex items-center justify-between">
                  <FormLabel className="text-sm font-medium">Password</FormLabel>
                  <Link
                    href="/auth/forgot-password"
                    className="text-sm font-medium text-ink hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <FormControl>
                  <PasswordInput
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="h-11 text-base"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      clearServerError();
                    }}
                    disabled={isPending}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[13px] border border-danger-line bg-white px-4 py-3"
            >
              <AlertCircle
                className="mt-0.5 h-[17px] w-[17px] flex-none text-danger"
                strokeWidth={2.1}
              />
              <span className="text-[13.5px] font-medium text-danger">{serverError}</span>
            </div>
          )}
          {/* A signup never confirmed isn't an account, so it fails like a
              wrong password; this is the way back, and it shows for every
              failure so it reveals nothing about any one address */}
          {serverError && (
            <p className="mt-2.5 text-[13px] leading-[1.5] text-ink-soft">
              Signed up but never opened the link we emailed?{" "}
              <Link
                className="font-semibold text-ink underline underline-offset-2"
                href="/auth/register"
              >
                Sign up again
              </Link>{" "}
              with the same email to get a new one.
            </p>
          )}

          <Button
            type="submit"
            className="mt-8 h-11 w-full text-base font-medium"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign in"
            )}
          </Button>
        </form>
      </Form>

      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 text-ink-soft">Or continue with</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Button
          className="h-11 w-full border-line text-sm text-ink-soft"
          disabled={isPending}
          variant="outline"
        >
          <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Google
        </Button>
        <Button
          className="h-11 w-full border-line text-sm text-ink-soft"
          disabled={isPending}
          variant="outline"
        >
          <svg className="mr-2 h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
          </svg>
          Facebook
        </Button>
      </div>
    </AuthLayout>
  );
}
