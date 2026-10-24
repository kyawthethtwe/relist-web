"use client";

import AuthLayout from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { registerSchema, type RegisterFormData } from "@/lib/auth-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MailCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRegister } from "@/services/queries/authQueries";
export default function RegisterPage() {
  // Set once the link is sent. Signup ends here: the account is pending, and
  // nobody is signed in, until the emailed link is opened.
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
  const { mutateAsync, isPending } = useRegister();
  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  });

  async function onSubmit(data: RegisterFormData) {
    try {
      const { email } = await mutateAsync({
        name: data.name,
        email: data.email,
        password: data.password,
      });
      setRegisteredEmail(email);
    } catch (error) {
      // Error toast handled within the mutation hook
      console.error("Registration error:", error);
    }
  }

  if (registeredEmail) {
    return (
      <AuthLayout
        title="Check your inbox"
        subtitle="One more step to finish creating your account."
      >
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 text-center">
          <MailCheck className="mx-auto mb-5 h-16 w-16 text-emerald-600" />
          <p className="mb-6 text-base leading-relaxed text-ink-soft">
            We&apos;ve sent a link to{" "}
            <span className="font-semibold text-ink">{registeredEmail}</span>. Open it within 24
            hours to finish signing up; your account isn&apos;t created until you do.
          </p>
          <Button asChild className="h-11 w-full" variant="outline">
            <Link href="/auth/login">Back to sign in</Link>
          </Button>
          <p className="mt-5 text-sm text-ink-soft">
            Nothing arrived? Check your spam folder, or{" "}
            <button
              className="font-semibold text-ink underline underline-offset-2"
              onClick={() => setRegisteredEmail(null)}
              type="button"
            >
              sign up again
            </button>{" "}
            with the same email to get a new link.
          </p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create an account"
      subtitle="Create your Relist account to list items and shop pre-loved finds."
      backTo={{
        label: "Already have an account? Sign in",
        href: "/auth/login",
      }}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-medium">Full Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter your name"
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
            name="email"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-medium">Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="Enter your email"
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
            name="password"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-medium">Password</FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder="Create a password"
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
                <FormLabel className="text-sm font-medium">Confirm Password</FormLabel>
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
            name="terms"
            render={({ field }) => (
              <FormItem className="mt-4 flex flex-row items-start space-x-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={isPending}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel className="text-sm font-normal">
                    I agree to the{" "}
                    <Link href="/policy?tab=terms" className="text-ink hover:underline">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link href="/policy?tab=privacy" className="text-ink hover:underline">
                      Privacy Policy
                    </Link>
                  </FormLabel>
                  <FormMessage className="text-xs" />
                </div>
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="mt-8 h-11 w-full text-base font-medium"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              "Create account"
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
