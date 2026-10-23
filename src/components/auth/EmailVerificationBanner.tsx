"use client";

import { useMyProfile, useResendVerificationEmail } from "@/services/queries/authQueries";
import { useUserStore } from "@/services/stores/user";
import { MailWarning } from "lucide-react";

/**
 * Reminds a signed-in user to verify their email. Nothing is blocked on it yet.
 *
 * Lives in the dashboard layout, not the storefront's: it reads the profile from
 * the API, and on public pages an expired session would turn that request's 401
 * into a redirect to the login page. Dashboard pages already make signed-in
 * calls, so it adds no new failure there.
 */
export default function EmailVerificationBanner() {
  const { user } = useUserStore();
  const { data: profile } = useMyProfile({ enabled: Boolean(user) });
  const resend = useResendVerificationEmail();

  // Waits for the profile rather than trusting the stored user: a store saved
  // before verification existed has no emailVerifiedAt, and a verified user
  // shouldn't see the banner flash up
  if (!user || !profile || profile.emailVerifiedAt) return null;

  return (
    <div
      className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[16px] border border-line bg-amberwash px-5 py-4 text-amberwash-foreground"
      role="status"
    >
      <MailWarning className="h-5 w-5 flex-none" strokeWidth={2.2} />
      <p className="m-0 min-w-0 flex-1 text-[14px] leading-[1.5]">
        <span className="font-bold">Verify your email address.</span> We sent a link to{" "}
        <span className="font-semibold">{profile.email}</span>. Open it to confirm the address is
        yours.
      </p>
      <button
        className="h-9 flex-none rounded-full border-[1.5px] border-amberwash-foreground/40 px-4 text-[13.5px] font-bold transition-colors hover:border-amberwash-foreground disabled:opacity-50"
        disabled={resend.isPending || resend.isSuccess}
        onClick={() => resend.mutate()}
        type="button"
      >
        {resend.isPending ? "Sending…" : resend.isSuccess ? "Sent" : "Resend"}
      </button>
    </div>
  );
}
