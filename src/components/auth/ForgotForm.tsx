"use client";

import { ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AuthCard } from "./AuthShell";
import { Field, PrimaryButton } from "./Field";
import { delay, useSimpleForm, validateEmail } from "./useSimpleForm";

const validators = { email: (v: string) => validateEmail(v) };

export function ForgotForm() {
  const form = useSimpleForm("forgot", { email: "" }, validators);
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.validateAll()) return;
    setLoading(true);
    await delay(900);
    setLoading(false);
    setSentTo(form.values.email.trim());
  }

  const back = (
    <Link href="/login" className="type-label inline-flex items-center gap-1.5">
      <ArrowLeft size={14} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
      Back to sign in
    </Link>
  );

  if (sentTo) {
    return (
      <AuthCard title="Check your inbox" after={back}>
        <div role="status">
          <div className="flex items-start gap-3">
            <CheckCircle2 size={20} strokeWidth={1.5} absoluteStrokeWidth aria-hidden className="mt-0.5 shrink-0 text-success" />
            <p className="type-body text-text-1">
              If an account exists for <strong className="font-semibold">{sentTo}</strong>, a reset link is on its
              way. It expires in 30 minutes.
            </p>
          </div>
          <p className="type-body-s mt-4 border-t border-border pt-4 text-text-2">
            We give the same answer whether or not the address is registered. Wrong address?{" "}
            <button type="button" onClick={() => setSentTo(null)} className="prose-link font-semibold text-accent">
              Try another email
            </button>
            .
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Reset your password"
      description="Enter the email you signed up with. We will send a link that sets a new password."
      after={back}
    >
      <form noValidate onSubmit={onSubmit} className="space-y-5">
        <Field
          id="forgot-email"
          name="email"
          label="Work email"
          required
          type="email"
          autoComplete="email"
          inputMode="email"
          value={form.values.email}
          error={form.errors.email}
          onValue={(v) => form.setValue("email", v)}
          onBlurField={() => form.blur("email")}
        />
        <PrimaryButton type="submit" loading={loading} className="w-full">
          {loading ? "Sending link" : "Send reset link"}
        </PrimaryButton>
      </form>
    </AuthCard>
  );
}
