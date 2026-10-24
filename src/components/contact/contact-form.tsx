"use client";

import {
  CONTACT_TOPICS,
  MESSAGE_MAX,
  type ContactTopic,
} from "@/components/contact/contact-static";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useSubmitContactForm } from "@/services/queries/emailQueries";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const ContactFormSchema = z.object({
  name: z.string().nonempty("Name is required"),
  email: z.string().email("Invalid email address"),
  orderNumber: z.string().optional(),
  message: z
    .string()
    .nonempty("Message is required")
    .max(MESSAGE_MAX, `Keep it under ${MESSAGE_MAX} characters`),
});

type ContactFormValues = z.infer<typeof ContactFormSchema>;

const REQUIRED = <span className="font-bold text-danger">*</span>;

const EMPTY_FORM: ContactFormValues = { name: "", email: "", orderNumber: "", message: "" };

// "Report listing" on a product page links here as
// /contact?topic=report&listing=<id>: start on that topic, with the listing
// already named in the message
function presetFrom(params: Pick<URLSearchParams, "get">) {
  const topic =
    CONTACT_TOPICS.find((option) => option.key === params.get("topic")) ?? CONTACT_TOPICS[0];
  const listing = params.get("listing");
  const message =
    listing && /^[0-9a-f-]{36}$/i.test(listing) ? `Listing: /products/${listing}\n\n` : "";
  return { topic, message };
}

const FIELD_LABEL = "text-[15px] font-bold tracking-[-0.015em]";
const INPUT =
  "h-12 w-full rounded-[11px] border border-line bg-white px-4 text-[15px] outline-none transition-colors placeholder:text-[hsl(var(--relist-ink-faint))] focus:border-ink";
const ERROR = "text-[12.5px] font-semibold text-danger";

export default function ContactForm() {
  const { mutateAsync, isPending } = useSubmitContactForm();
  const searchParams = useSearchParams();
  // Read once: the preset only seeds the form, it doesn't follow the URL
  const [preset] = useState(() => presetFrom(searchParams));
  const captchaRef = useRef<HCaptcha>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaError, setCaptchaError] = useState<string | null>(null);
  const [topic, setTopic] = useState<ContactTopic>(preset.topic);
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormValues>({
    resolver: zodResolver(ContactFormSchema),
    defaultValues: { ...EMPTY_FORM, message: preset.message },
  });

  // Counted locally rather than with `watch()`, which the React Compiler
  // cannot memoize and which would de-optimise this whole component.
  const [messageLength, setMessageLength] = useState(preset.message.length);
  const { onChange: onMessageChange, ...messageField } = register("message");

  const onCaptchaVerify = (token: string) => {
    setCaptchaToken(token);
    setCaptchaError(null);
  };

  const onCaptchaExpire = () => {
    setCaptchaToken(null);
    setCaptchaError("Captcha expired. Please verify again.");
  };

  const onCaptchaError = (err: string) => {
    setCaptchaToken(null);
    setCaptchaError("Captcha verification failed. Please try again.");
    console.error("hCaptcha Error:", err);
  };

  const onSubmit = async (data: ContactFormValues) => {
    if (!consent) {
      setConsentError(true);
      return;
    }
    if (!captchaToken) {
      setCaptchaError("Please complete the captcha verification");
      return;
    }

    // The API takes a single `subject` string, so the chosen topic — and the
    // order number when the topic needs one — are folded into it.
    const reference = topic.needsOrder ? data.orderNumber?.trim() : "";
    const subject = reference ? `${topic.label} · ${reference}` : topic.label;

    try {
      await mutateAsync({
        name: data.name,
        email: data.email,
        subject,
        message: data.message,
        captchaToken,
      });

      reset(EMPTY_FORM);
      setMessageLength(0);
      setTopic(CONTACT_TOPICS[0]);
      setConsent(false);
      setCaptchaToken(null);
      captchaRef.current?.resetCaptcha();
    } catch (error) {
      console.error(error);
      captchaRef.current?.resetCaptcha();
      setCaptchaToken(null);
    }
  };

  return (
    <section className="flex flex-col gap-[18px]">
      <div className="flex flex-wrap items-baseline justify-between gap-5">
        <h2 className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-faint">
          Send us a message
        </h2>
        <span className="text-[13px] text-ink-meta">Fields marked {REQUIRED} are required</span>
      </div>

      <form
        className="flex flex-col gap-[26px] rounded-[18px] border border-line bg-white px-5 pb-8 pt-[30px] sm:px-8"
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline gap-2">
            <span className={FIELD_LABEL}>What&rsquo;s this about?</span>
            {REQUIRED}
          </div>
          <div className="flex flex-wrap gap-2">
            {CONTACT_TOPICS.map((option) => (
              <button
                className={cn(
                  "h-[38px] rounded-full border-[1.5px] px-4 text-[14px] font-semibold transition-colors",
                  option.key === topic.key
                    ? "border-ink bg-ink text-paper"
                    : "border-line-strong text-ink-soft hover:border-ink"
                )}
                key={option.key}
                onClick={() => setTopic(option)}
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>
          {/* The topic becomes the message subject; no reply times are promised
              because none are measured. */}
          <div className="flex items-center gap-2.5 rounded-[10px] bg-paper px-3.5 py-[11px]">
            <Info className="h-[15px] w-[15px] flex-none text-lime-dark" strokeWidth={2.1} />
            <span className="text-[13px] text-ink-soft">{topic.note}</span>
          </div>
        </div>

        {topic.needsOrder && (
          <div className="flex flex-col gap-2.5">
            <span className={FIELD_LABEL}>Order number</span>
            <input
              className={INPUT}
              placeholder="e.g. #RL-48210"
              type="text"
              {...register("orderNumber")}
            />
            <span className="text-[12.5px] text-ink-meta">
              Find it on the order in your dashboard. Adding it cuts our reply time roughly in half.
            </span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-baseline gap-1.5">
              <span className={FIELD_LABEL}>Your name</span>
              {REQUIRED}
            </div>
            <input className={INPUT} placeholder="Jame Mercer" type="text" {...register("name")} />
            {errors.name && <span className={ERROR}>{errors.name.message}</span>}
          </div>
          <div className="flex flex-col gap-2.5">
            <div className="flex items-baseline gap-1.5">
              <span className={FIELD_LABEL}>Email</span>
              {REQUIRED}
            </div>
            <input
              className={INPUT}
              placeholder="you@example.com"
              type="email"
              {...register("email")}
            />
            {errors.email && <span className={ERROR}>{errors.email.message}</span>}
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-1.5">
              <span className={FIELD_LABEL}>Tell us what happened</span>
              {REQUIRED}
            </div>
            <span
              className={cn(
                "font-mono text-[11px]",
                messageLength > MESSAGE_MAX ? "text-danger" : "text-paper-faint"
              )}
            >
              {messageLength} / {MESSAGE_MAX}
            </span>
          </div>
          <textarea
            className="min-h-[148px] w-full resize-y rounded-[11px] border border-line bg-white px-4 py-3.5 text-[15px] leading-[1.55] outline-none transition-colors placeholder:text-[hsl(var(--relist-ink-faint))] focus:border-ink"
            placeholder={topic.hint}
            {...messageField}
            onChange={(event) => {
              setMessageLength(event.target.value.length);
              void onMessageChange(event);
            }}
          />
          {errors.message && <span className={ERROR}>{errors.message.message}</span>}
        </div>

        <div className="flex flex-col gap-4 border-t border-line-soft pt-[22px]">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="flex flex-col gap-3">
              <div className="flex items-start gap-2.5">
                <Checkbox
                  checked={consent}
                  className="mt-0.5 h-[19px] w-[19px] rounded-[5px] border-[1.5px] border-line-control data-[state=checked]:border-ink data-[state=checked]:bg-ink"
                  id="contact-consent"
                  onCheckedChange={(next) => {
                    setConsent(next === true);
                    if (next === true) setConsentError(false);
                  }}
                />
                <label
                  className="max-w-[320px] cursor-pointer text-[13.5px] leading-[1.45] text-ink-muted"
                  htmlFor="contact-consent"
                >
                  I agree to the{" "}
                  <Link className="font-bold text-lime-dark hover:underline" href="/policy">
                    privacy policy
                  </Link>
                  .
                </label>
              </div>
              {consentError && <span className={ERROR}>Please accept the privacy policy</span>}

              <div className="flex max-w-full flex-col gap-2 overflow-x-auto">
                <HCaptcha
                  onError={onCaptchaError}
                  onExpire={onCaptchaExpire}
                  onVerify={onCaptchaVerify}
                  ref={captchaRef}
                  sitekey={process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY!}
                />
                {captchaError && <span className={ERROR}>{captchaError}</span>}
              </div>
            </div>

            <button
              className="h-[52px] flex-none rounded-full bg-lime px-8 text-[16.5px] font-bold text-ink transition-colors hover:bg-lime-hover disabled:opacity-50"
              disabled={isPending}
              type="submit"
            >
              {isPending ? "Sending…" : "Send message"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
