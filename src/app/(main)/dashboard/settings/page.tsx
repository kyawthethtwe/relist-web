"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import StatusPill from "@/components/dashboard/StatusPill";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/password-input";
import { getApiErrorMessage } from "@/lib/api-error";
import { changeEmailSchema, type ChangeEmailFormData } from "@/lib/auth-schema";
import { cn, initialsOf } from "@/lib/utils";
import {
  useMyProfile,
  useRequestEmailChange,
  useUpdateMyProfile,
} from "@/services/queries/authQueries";
import { useUserStore } from "@/services/stores/user";
import { zodResolver } from "@hookform/resolvers/zod";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const profileSchema = z.object({
  name: z.string().min(2, "Name is too short"),
  phone: z.string().optional(),
  avatarUrl: z.union([z.literal(""), z.string().url("Avatar URL must be a valid URL")]).optional(),
  street: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
  country: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

const CARD = "overflow-hidden rounded-[16px] border border-line bg-white";
const CARD_TITLE =
  "border-b border-line-soft px-[22px] py-[18px] text-[16.5px] font-extrabold tracking-[-0.02em]";
const FIELD_LABEL = "font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-faint";
const FIELD =
  "h-[42px] w-full rounded-[10px] border border-line px-3.5 text-[14.5px] font-semibold outline-none transition-colors focus:border-ink";
const PROFILE_FORM_ID = "profile-form";

export default function SettingsPage() {
  const { user, updateProfile } = useUserStore();
  const { data: profile, isLoading: isProfileLoading } = useMyProfile();
  const updateProfileMutation = useUpdateMyProfile();
  const [editingPhoto, setEditingPhoto] = useState(false);

  const form = useForm<ProfileFormData>({
    defaultValues: {
      name: user?.name || "",
      phone: user?.phone || "",
      avatarUrl: user?.avatarUrl || user?.avatar || "",
      street: user?.address?.street || "",
      city: user?.address?.city || "",
      state: user?.address?.state || "",
      zipCode: user?.address?.zipCode || "",
      country: user?.address?.country || "",
    },
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    if (!profile) return;

    form.reset({
      name: profile.name || "",
      phone: profile.phone || "",
      avatarUrl: profile.avatarUrl || "",
      street: profile.address?.street || "",
      city: profile.address?.city || "",
      state: profile.address?.state || "",
      zipCode: profile.address?.zipCode || "",
      country: profile.address?.country || "",
    });
  }, [form, profile]);

  const onSubmit = async (data: ProfileFormData) => {
    try {
      const normalizedAddress = {
        street: data.street?.trim(),
        city: data.city?.trim(),
        state: data.state?.trim(),
        zipCode: data.zipCode?.trim(),
        country: data.country?.trim(),
      };

      const hasAddress = Object.values(normalizedAddress).some(Boolean);

      const updated = await updateProfileMutation.mutateAsync({
        name: data.name.trim(),
        phone: data.phone?.trim() || undefined,
        avatarUrl: data.avatarUrl?.trim() || undefined,
        address: hasAddress ? normalizedAddress : undefined,
      });

      updateProfile({
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        phone: updated.phone || undefined,
        avatar: updated.avatarUrl || undefined,
        avatarUrl: updated.avatarUrl || undefined,
        address: updated.address || undefined,
      });
      setEditingPhoto(false);
    } catch (error) {
      console.error("Failed to update profile:", error);
    }
  };

  const displayName = profile?.name || user?.name || "Relist user";
  const avatarUrl = profile?.avatarUrl || user?.avatarUrl || user?.avatar;
  // TODO: STATIC — the backend has no handle field; this is derived for display only.
  const handle = `@${(profile?.email || user?.email || "you").split("@")[0]}`;

  // The email card is its own <form>, and forms can't nest, so the profile form
  // only wraps the Account card. The avatar URL field in the side column joins
  // it through the form attribute.
  return (
    <Form {...form}>
      <div className="grid items-start gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="flex flex-col gap-4">
          <form className={CARD} id={PROFILE_FORM_ID} onSubmit={form.handleSubmit(onSubmit)}>
            <h2 className={CARD_TITLE}>Account</h2>
            <div className="flex flex-col gap-[18px] p-[22px]">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="flex flex-col gap-[7px] space-y-0">
                      <span className={FIELD_LABEL}>Display name</span>
                      <FormControl>
                        <input className={FIELD} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex flex-col gap-[7px]">
                  <span className={FIELD_LABEL}>Handle</span>
                  <div className={cn(FIELD, "flex items-center bg-paper text-ink-meta")}>
                    {handle}
                  </div>
                </div>
              </div>

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem className="flex flex-col gap-[7px] space-y-0">
                    <span className={FIELD_LABEL}>Phone</span>
                    <FormControl>
                      <input className={FIELD} type="tel" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex flex-col gap-3 border-t border-line-soft pt-[18px]">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className={FIELD_LABEL}>Address</span>
                  {/* Only stored on the profile: checkout doesn't prefill
                      from it, and listings never show it */}
                  <span className="text-[12.5px] text-ink-meta">
                    Saved to your profile. Checkout asks for the delivery address each time.
                  </span>
                </div>

                <FormField
                  control={form.control}
                  name="street"
                  render={({ field }) => (
                    <FormItem className="space-y-0">
                      <FormControl>
                        <input className={FIELD} placeholder="Street address" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-3.5 sm:grid-cols-2">
                  {(
                    [
                      ["city", "City"],
                      ["state", "State"],
                      ["zipCode", "ZIP code"],
                      ["country", "Country"],
                    ] as const
                  ).map(([name, placeholder]) => (
                    <FormField
                      control={form.control}
                      key={name}
                      name={name}
                      render={({ field }) => (
                        <FormItem className="space-y-0">
                          <FormControl>
                            <input className={FIELD} placeholder={placeholder} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-2.5 pt-0.5">
                <button
                  className="h-11 rounded-full bg-lime px-[22px] text-[14.5px] font-bold text-ink transition-colors hover:bg-lime-hover disabled:opacity-50"
                  disabled={isProfileLoading || updateProfileMutation.isPending}
                  type="submit"
                >
                  {updateProfileMutation.isPending ? "Saving…" : "Save changes"}
                </button>
                <button
                  className="h-11 rounded-full border-[1.5px] border-line-strong px-5 text-[14.5px] font-bold text-ink transition-colors hover:border-ink"
                  onClick={() => form.reset()}
                  type="button"
                >
                  Discard
                </button>
              </div>
            </div>
          </form>

          <EmailCard
            email={profile?.email ?? user?.email}
            emailVerifiedAt={profile ? profile.emailVerifiedAt : user?.emailVerifiedAt}
            pendingEmail={profile ? profile.pendingEmail : user?.pendingEmail}
          />
        </div>

        <div className="flex flex-col gap-4">
          <section className={cn(CARD, "flex flex-col gap-[18px] p-6")}>
            <div className="flex items-center gap-3.5">
              <span className="flex h-[58px] w-[58px] flex-none items-center justify-center overflow-hidden rounded-full bg-ink text-[20px] font-extrabold text-lime">
                {avatarUrl ? (
                  <Image
                    alt={displayName}
                    className="h-full w-full object-cover"
                    height={58}
                    src={avatarUrl}
                    width={58}
                  />
                ) : (
                  initialsOf(displayName)
                )}
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate text-[18px] font-extrabold tracking-[-0.025em]">
                  {displayName}
                </span>
                <span className="truncate font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">
                  {user?.email}
                </span>
              </div>
            </div>

            {/* The design's "Change photo" opens a file picker; the real field is a
                URL, so the button reveals it rather than pretending to upload. */}
            {editingPhoto && (
              <FormField
                control={form.control}
                name="avatarUrl"
                render={({ field }) => (
                  <FormItem className="flex flex-col gap-[7px] space-y-0">
                    <span className={FIELD_LABEL}>Avatar URL</span>
                    <FormControl>
                      <input
                        className={FIELD}
                        form={PROFILE_FORM_ID}
                        placeholder="https://example.com/avatar.jpg"
                        type="url"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <button
              className="h-10 rounded-full border-[1.5px] border-line-strong text-[14px] font-bold text-ink transition-colors hover:border-ink"
              onClick={() => setEditingPhoto((open) => !open)}
              type="button"
            >
              {editingPhoto ? "Hide photo field" : "Change photo"}
            </button>
          </section>

          <section className="flex flex-col gap-3 rounded-[16px] border border-danger-line bg-white px-6 py-[22px]">
            <span className="text-[15.5px] font-extrabold tracking-[-0.02em]">Close account</span>
            <p className="m-0 text-[13.5px] leading-[1.5] text-ink-meta">
              Your listings come down and open orders must be settled first. This can&rsquo;t be
              undone.
            </p>
            {/* TODO: STATIC — there is no account-deletion endpoint. */}
            <AlertDialog>
              <AlertDialogTrigger className="self-start text-[13.5px] font-bold text-danger hover:underline">
                Close my account
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Close your Relist account?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Account closure isn&rsquo;t available yet — nothing will be deleted.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep my account</AlertDialogCancel>
                  <AlertDialogAction onClick={() => toast.info("Account closure isn't live yet.")}>
                    I understand
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </section>
        </div>
      </div>
    </Form>
  );
}

/**
 * The sign-in address and its change flow. The new address only takes over once
 * the link mailed to it is opened, so until then this shows it as pending.
 */
function EmailCard({
  email,
  emailVerifiedAt,
  pendingEmail,
}: {
  email?: string;
  emailVerifiedAt?: string | null;
  pendingEmail?: string | null;
}) {
  const [isChanging, setIsChanging] = useState(false);
  const requestChange = useRequestEmailChange();
  const form = useForm<ChangeEmailFormData>({
    defaultValues: { newEmail: "", currentPassword: "" },
    resolver: zodResolver(changeEmailSchema),
  });
  const serverError = form.formState.errors.root?.message;

  const close = () => {
    form.reset();
    setIsChanging(false);
  };

  const onSubmit = async (data: ChangeEmailFormData) => {
    try {
      await requestChange.mutateAsync(data);
      close();
    } catch (error) {
      const message = getApiErrorMessage(error, "Couldn't start the change. Please try again.");
      // Put the API's reason next to the field it is about
      if (message === "Current password is incorrect") {
        form.setError("currentPassword", { message });
      } else if (
        message === "Email is already in use" ||
        message === "That is already your email address"
      ) {
        form.setError("newEmail", { message });
      } else {
        form.setError("root", { message });
      }
    }
  };

  return (
    <section className={CARD}>
      <h2 className={CARD_TITLE}>Email</h2>
      <div className="flex flex-col gap-[18px] p-[22px]">
        <div className="flex flex-col gap-[7px]">
          <div className="flex items-center gap-2">
            <span className={FIELD_LABEL}>Sign-in email</span>
            {/* Unknown until the profile loads: show no badge rather than a wrong one */}
            {emailVerifiedAt !== undefined && (
              <StatusPill
                label={emailVerifiedAt ? "Verified" : "Not verified"}
                tone={emailVerifiedAt ? "positive" : "attention"}
              />
            )}
          </div>
          <div className={cn(FIELD, "flex items-center bg-paper text-ink-meta")}>
            <span className="truncate">{email}</span>
          </div>
        </div>

        {pendingEmail && (
          <p
            className="m-0 rounded-[10px] bg-amberwash px-3.5 py-3 text-[13.5px] leading-[1.5] text-amberwash-foreground"
            role="status"
          >
            Check the inbox of <span className="font-bold">{pendingEmail}</span> for a link to
            confirm the change. It expires an hour after it was sent; until you open it, keep
            signing in with {email}.
          </p>
        )}

        {isChanging ? (
          <Form {...form}>
            <form className="flex flex-col gap-3.5" onSubmit={form.handleSubmit(onSubmit)}>
              <FormField
                control={form.control}
                name="newEmail"
                render={({ field }) => (
                  <FormItem className="flex flex-col gap-[7px] space-y-0">
                    <span className={FIELD_LABEL}>New email</span>
                    <FormControl>
                      <input
                        autoComplete="email"
                        className={FIELD}
                        disabled={requestChange.isPending}
                        type="email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="currentPassword"
                render={({ field }) => (
                  <FormItem className="flex flex-col gap-[7px] space-y-0">
                    <span className={FIELD_LABEL}>Current password</span>
                    <FormControl>
                      <PasswordInput
                        autoComplete="current-password"
                        className={FIELD}
                        disabled={requestChange.isPending}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {serverError && (
                <p className="m-0 text-[13px] font-semibold text-danger" role="alert">
                  {serverError}
                </p>
              )}
              <p className="m-0 text-[12.5px] leading-[1.5] text-ink-meta">
                We&rsquo;ll email a confirmation link to the new address and let your current one
                know.
              </p>
              <div className="flex gap-2.5">
                <button
                  className="h-11 rounded-full bg-lime px-[22px] text-[14.5px] font-bold text-ink transition-colors hover:bg-lime-hover disabled:opacity-50"
                  disabled={requestChange.isPending}
                  type="submit"
                >
                  {requestChange.isPending ? "Sending…" : "Send confirmation link"}
                </button>
                <button
                  className="h-11 rounded-full border-[1.5px] border-line-strong px-5 text-[14.5px] font-bold text-ink transition-colors hover:border-ink"
                  disabled={requestChange.isPending}
                  onClick={close}
                  type="button"
                >
                  Cancel
                </button>
              </div>
            </form>
          </Form>
        ) : (
          <button
            className="h-10 self-start rounded-full border-[1.5px] border-line-strong px-5 text-[14px] font-bold text-ink transition-colors hover:border-ink"
            onClick={() => setIsChanging(true)}
            type="button"
          >
            {pendingEmail ? "Use a different address" : "Change email"}
          </button>
        )}
      </div>
    </section>
  );
}
