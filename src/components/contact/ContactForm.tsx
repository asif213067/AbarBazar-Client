"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import emailjs from "@emailjs/browser";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

const INQUIRY_TYPES = [
  "General Inquiry",
  "Listing or Order Support",
  "Seller Verification",
  "Report a Listing",
  "Partnerships",
] as const;

const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name is too long"),
  email: z.email("Please enter a valid email address"),
  inquiryType: z.string().min(1, "Please select an inquiry type"),
  subject: z
    .string()
    .trim()
    .min(3, "Subject must be at least 3 characters")
    .max(120, "Subject must be at most 120 characters"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message must be at most 2000 characters"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const [isSending, setIsSending] = useState(false);
  const [submitState, setSubmitState] = useState<
    { type: "success" | "error"; message: string } | null
  >(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: "",
      email: "",
      inquiryType: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    if (isSending) return;
    setSubmitState(null);

    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
      const msg =
        "Contact form email delivery is not configured right now. Please try again later.";
      setSubmitState({ type: "error", message: msg });
      toast.error(msg);
      return;
    }

    setIsSending(true);
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: values.fullName,
          from_email: values.email,
          inquiry_type: values.inquiryType,
          subject: values.subject,
          message: values.message,
        },
        { publicKey: EMAILJS_PUBLIC_KEY }
      );

      reset();
      const successMsg =
        "Your message has been sent! Our team will get back to you soon.";
      setSubmitState({ type: "success", message: successMsg });
      toast.success(successMsg);
    } catch {
      const errorMsg =
        "Could not send your message right now. Please check your connection and try again.";
      setSubmitState({ type: "error", message: errorMsg });
      toast.error(errorMsg);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/70 pb-4">
        <div>
          <h2 className="font-display text-2xl text-foreground">
            Send Us a Message
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Fill out the form below and our team will respond to your email.
          </p>
        </div>
        <span className="text-[11px] text-muted-foreground">
          * Required fields
        </span>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-5 space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Full Name <span className="text-destructive">*</span>
            </label>
            <input
              id="contact-name"
              type="text"
              autoComplete="name"
              placeholder="e.g., Tanvir Ahmed"
              className={`h-11 w-full rounded-lg border bg-surface-low px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:bg-card focus:outline-none ${
                errors.fullName
                  ? "border-destructive focus:border-destructive"
                  : "border-border focus:border-primary"
              }`}
              {...register("fullName")}
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-destructive">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Email Address <span className="text-destructive">*</span>
            </label>
            <input
              id="contact-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={`h-11 w-full rounded-lg border bg-surface-low px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:bg-card focus:outline-none ${
                errors.email
                  ? "border-destructive focus:border-destructive"
                  : "border-border focus:border-primary"
              }`}
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-inquiry"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Inquiry Type <span className="text-destructive">*</span>
            </label>
            <select
              id="contact-inquiry"
              className={`h-11 w-full rounded-lg border bg-surface-low px-3 text-sm text-foreground transition-colors focus:bg-card focus:outline-none ${
                errors.inquiryType
                  ? "border-destructive focus:border-destructive"
                  : "border-border focus:border-primary"
              }`}
              {...register("inquiryType")}
            >
              <option value="">Select an inquiry type</option>
              {INQUIRY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.inquiryType && (
              <p className="mt-1 text-xs text-destructive">
                {errors.inquiryType.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-subject"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Subject <span className="text-destructive">*</span>
            </label>
            <input
              id="contact-subject"
              type="text"
              placeholder="Brief summary of your message"
              className={`h-11 w-full rounded-lg border bg-surface-low px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:bg-card focus:outline-none ${
                errors.subject
                  ? "border-destructive focus:border-destructive"
                  : "border-border focus:border-primary"
              }`}
              {...register("subject")}
            />
            {errors.subject && (
              <p className="mt-1 text-xs text-destructive">
                {errors.subject.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="mb-1.5 block text-xs font-semibold text-foreground"
          >
            Message <span className="text-destructive">*</span>
          </label>
          <textarea
            id="contact-message"
            rows={5}
            placeholder="Share details about your question, listing ID, or feedback..."
            className={`w-full rounded-lg border bg-surface-low px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:bg-card focus:outline-none ${
              errors.message
                ? "border-destructive focus:border-destructive"
                : "border-border focus:border-primary"
            }`}
            {...register("message")}
          />
          {errors.message && (
            <p className="mt-1 text-xs text-destructive">
              {errors.message.message}
            </p>
          )}
        </div>

        {submitState ? (
          <div
            role={submitState.type === "error" ? "alert" : "status"}
            className={`flex items-start gap-2.5 rounded-xl border p-4 text-xs leading-5 ${
              submitState.type === "success"
                ? "border-primary/30 bg-primary-container/30 text-foreground"
                : "border-destructive/30 bg-destructive/5 text-destructive"
            }`}
          >
            {submitState.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <p>{submitState.message}</p>
          </div>
        ) : null}

        <div className="flex flex-col items-start justify-between gap-3 pt-2 sm:flex-row sm:items-center">
          <p className="text-[11px] text-muted-foreground">
            We respect your privacy and only use your details to respond.
          </p>
          <Button
            type="submit"
            disabled={isSending}
            className="h-10 gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            {isSending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            {isSending ? "Sending..." : "Submit Message"}
          </Button>
        </div>
      </form>
    </div>
  );
}
