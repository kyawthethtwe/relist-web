"use client";

import {
  NOTIFICATION_TOGGLES,
  PROFILE_STATS,
  VERIFICATION_STEPS,
} from "@/components/dashboard/dashboard-mock";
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
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { cn, initialsOf } from "@/lib/utils";
import { useMyProfile, useUpdateMyProfile } from "@/services/queries/authQueries";
import { useUserStore } from "@/services/stores/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Check, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const profileSchema = z.object({
  name: z.string().min(2, "Name is too short"),
  email: z.string().email("Invalid email address"),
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

export default function SettingsPage() {
  const { user, updateProfile } = useUserStore();
  const { data: profile, isLoading: isProfileLoading } = useMyProfile();
  const updateProfileMutation = useUpdateMyProfile();
  const [editingPhoto, setEditingPhoto] = useState(false);

  // TODO: STATIC — no notification-preferences endpoint; this never persists.
  const [notifications, setNotifications] = useState(() =>
    Object.fromEntries(NOTIFICATION_TOGGLES.map((toggle) => [toggle.id, toggle.defaultOn]))
  );

  const form = useForm<ProfileFormData>({
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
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
      email: profile.email || "",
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
        email: data.email.trim().toLowerCase(),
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

  return (
    <Form {...form}>
      <form
        className="grid items-start gap-4 lg:grid-cols-[1.35fr_1fr]"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <div className="flex flex-col gap-4">
          <section className={CARD}>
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
                name="email"
                render={({ field }) => (
                  <FormItem className="flex flex-col gap-[7px] space-y-0">
                    <span className={FIELD_LABEL}>Email</span>
                    <div className="relative">
                      <FormControl>
                        <input className={cn(FIELD, "pr-[104px]")} type="email" {...field} />
                      </FormControl>
                      {/* TODO: STATIC — no email-verification flag on the user model. */}
                      <span className="pointer-events-none absolute right-3.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-lime-dark">
                        <Check className="h-3 w-3" strokeWidth={3} />
                        Verified
                      </span>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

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
                  <span className={FIELD_LABEL}>Pickup area</span>
                  <span className="text-[12.5px] text-ink-meta">
                    Exact address shared only after a sale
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
          </section>

          <section className={CARD}>
            <h2 className={CARD_TITLE}>Notifications</h2>
            <div className="px-[22px] py-2">
              {NOTIFICATION_TOGGLES.map((toggle, index) => {
                const isOn = notifications[toggle.id];
                return (
                  <div
                    className={cn(
                      "flex items-center gap-4 py-4",
                      index < NOTIFICATION_TOGGLES.length - 1 && "border-b border-line-soft"
                    )}
                    key={toggle.id}
                  >
                    <div className="flex flex-1 flex-col gap-0.5">
                      <span className="text-[15px] font-bold tracking-[-0.015em]">
                        {toggle.label}
                      </span>
                      <span className="text-[13px] text-ink-meta">{toggle.note}</span>
                    </div>
                    <button
                      aria-checked={isOn}
                      aria-label={toggle.label}
                      className={cn(
                        "flex h-6 w-[42px] flex-none items-center rounded-full p-[3px] transition-colors",
                        isOn ? "justify-end bg-lime" : "justify-start bg-line-control"
                      )}
                      onClick={() =>
                        setNotifications((prev) => ({ ...prev, [toggle.id]: !prev[toggle.id] }))
                      }
                      role="switch"
                      type="button"
                    >
                      <span className="h-[18px] w-[18px] rounded-full bg-white shadow-[0_1px_3px_rgba(27,28,33,0.2)]" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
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
                {/* TODO: STATIC — `UserProfileResponse` carries no join date. */}
                <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">
                  Member since {PROFILE_STATS.memberSince}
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

          <section className={CARD}>
            <h2 className={CARD_TITLE}>Verification</h2>
            {/* TODO: STATIC — no KYC/verification model exists on the backend. */}
            <div className="px-[22px] py-2">
              {VERIFICATION_STEPS.map((step, index) => (
                <div
                  className={cn(
                    "flex items-center gap-3 py-[15px]",
                    index < VERIFICATION_STEPS.length - 1 && "border-b border-line-soft"
                  )}
                  key={step.id}
                >
                  {step.done ? (
                    <ShieldCheck
                      className="h-[17px] w-[17px] flex-none text-lime-dark"
                      strokeWidth={2.2}
                    />
                  ) : (
                    <AlertCircle
                      className="h-[17px] w-[17px] flex-none text-ochre"
                      strokeWidth={2.1}
                    />
                  )}
                  <span className="flex-1 text-[14.5px] font-semibold">{step.label}</span>
                  {step.done ? (
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-lime-dark">
                      Done
                    </span>
                  ) : (
                    <button
                      className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-lime-dark hover:underline"
                      onClick={() => toast.info("Payout accounts aren't live yet.")}
                      type="button"
                    >
                      {step.action}
                    </button>
                  )}
                </div>
              ))}
            </div>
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
      </form>
    </Form>
  );
}
