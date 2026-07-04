"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSubmitContactForm } from "@/services/queries/emailQueries";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const ContactFormSchema = z.object({
  name: z.string().nonempty("Name is required"),
  email: z.string().email("Invalid email address"),
  subject: z.string().nonempty("Subject is required"),
  message: z.string().nonempty("Message is required"),
});
type ContactFormValues = z.infer<typeof ContactFormSchema>;

interface ContactFormProps {
  showHeader?: boolean;
}

export default function ContactForm({ showHeader = true }: ContactFormProps) {
  const { mutateAsync, isPending } = useSubmitContactForm();
  const captchaRef = useRef<HCaptcha>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaError, setCaptchaError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormValues>({
    resolver: zodResolver(ContactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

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
    try {
      // Validate captcha
      if (!captchaToken) {
        setCaptchaError("Please complete the captcha verification");
        return;
      }

      await mutateAsync({
        ...data,
        captchaToken,
      });

      reset();
      setCaptchaToken(null);
      captchaRef.current?.resetCaptcha();
    } catch (error) {
      console.error(error);
      // Reset captcha on error
      captchaRef.current?.resetCaptcha();
      setCaptchaToken(null);
    }
  };

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 md:py-24 2xl:max-w-6xl">
      <div className="space-y-8">
        {showHeader && (
          <div className="space-y-3 text-center">
            <h1 className="text-3xl font-bold tracking-tighter md:text-4xl 2xl:text-5xl">
              Get in Touch
            </h1>
            <p className="mx-auto mt-2 max-w-2xl text-base text-gray-500 dark:text-gray-400 md:text-lg xl:text-xl">
              Have a question, suggestion, or issue to report? Fill out the form below and
              we&apos;ll get back to you as soon as possible.
            </p>
          </div>
        )}
        <Card className="shadow-md">
          <CardContent className="space-y-6 pt-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium lg:text-base 2xl:text-lg">
                  Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="Enter your name"
                  className="h-11"
                  {...register("name")}
                />
                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium lg:text-base 2xl:text-lg">
                  Email <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  className="h-11"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject" className="text-sm font-medium lg:text-base 2xl:text-lg">
                Subject <span className="text-red-500">*</span>
              </Label>
              <Input
                id="subject"
                placeholder="Enter a subject"
                className="h-11"
                {...register("subject")}
              />
              {errors.subject && (
                <p className="mt-1 text-xs text-red-500">{errors.subject.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="message" className="text-sm font-medium lg:text-base 2xl:text-lg">
                Message <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="message"
                placeholder="Enter your message"
                className="min-h-[150px] resize-y"
                {...register("message")}
              />
              {errors.message && (
                <p className="mt-1 text-xs text-red-500">{errors.message.message}</p>
              )}
            </div>

            {/* hCaptcha */}
            <div className="flex flex-col items-center justify-center space-y-2">
              <HCaptcha
                ref={captchaRef}
                sitekey={process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY!}
                onVerify={onCaptchaVerify}
                onExpire={onCaptchaExpire}
                onError={onCaptchaError}
              />
              {captchaError && <p className="text-xs text-red-500">{captchaError}</p>}
            </div>
          </CardContent>
          <CardFooter className="flex justify-center pb-6">
            <Button
              type="submit"
              className="px-8 py-2.5 text-sm font-medium transition-all lg:text-base 2xl:text-lg"
              onClick={(event) => void handleSubmit(onSubmit)(event)}
              disabled={isPending}
            >
              {isPending ? "Submitting..." : "Submit"}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
