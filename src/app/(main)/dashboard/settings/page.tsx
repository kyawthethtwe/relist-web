"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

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
import { useMyProfile, useUpdateMyProfile } from "@/services/queries/authQueries";
import { useUserStore } from "@/services/stores/user";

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

export default function SettingsPage() {
  const { user, updateProfile } = useUserStore();
  const { data: profile, isLoading: isProfileLoading } = useMyProfile();
  const updateProfileMutation = useUpdateMyProfile();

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
    } catch (error) {
      console.error("Failed to update profile:", error);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-l-4 border-line border-l-lime bg-white p-5 md:p-6">
        <p className="page-kicker mb-1">Profile</p>
        <h2 className="text-2xl font-black tracking-tight text-ink md:text-3xl">
          Account settings
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft md:text-base">
          Keep your contact and shipping details current for smoother transactions.
        </p>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 md:p-6">
        <Form {...form}>
          <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-ink-soft">Full name</FormLabel>
                    <FormControl>
                      <Input className="h-11 rounded-xl border-line" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-ink-soft">Email</FormLabel>
                    <FormControl>
                      <Input className="h-11 rounded-xl border-line" type="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-ink-soft">Phone number</FormLabel>
                  <FormControl>
                    <Input className="h-11 rounded-xl border-line" type="tel" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="street"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-ink-soft">
                    Street address
                  </FormLabel>
                  <FormControl>
                    <Input className="h-11 rounded-xl border-line" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-ink-soft">City</FormLabel>
                    <FormControl>
                      <Input className="h-11 rounded-xl border-line" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="avatarUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-ink-soft">Avatar URL</FormLabel>
                    <FormControl>
                      <Input
                        className="h-11 rounded-xl border-line"
                        placeholder="https://example.com/avatar.jpg"
                        type="url"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="state"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-ink-soft">State</FormLabel>
                    <FormControl>
                      <Input className="h-11 rounded-xl border-line" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="zipCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-ink-soft">ZIP code</FormLabel>
                    <FormControl>
                      <Input className="h-11 rounded-xl border-line" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-ink-soft">Country</FormLabel>
                    <FormControl>
                      <Input className="h-11 rounded-xl border-line" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button
              className="h-11 rounded-xl px-6"
              disabled={isProfileLoading || updateProfileMutation.isPending}
              type="submit"
            >
              {updateProfileMutation.isPending ? "Saving..." : "Save changes"}
            </Button>
          </form>
        </Form>
      </section>
    </div>
  );
}
