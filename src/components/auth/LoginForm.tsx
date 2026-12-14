"use client";

import { AlertTriangle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthCard } from "./AuthShell";
import { ErrorSummary, Field, PrimaryButton } from "./Field";
import { OAuthButtons, OrRule } from "./OAuthButtons";
import { delay, useSimpleForm, validateEmail } from "./useSimpleForm";

type Mode = "password" | "magic";

const validators = {
  email: (v: string) => validateEmail(v),
  password: (v: string) => (v ? undefined : "Enter your password."),
};

export function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("password");
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [linkSentTo, setLinkSentTo] = useState<string | null>(null);

  const form = useSimpleForm("login", { email: "", password: "" }, validators);
  const { values, errors } = form;

  // Magic link only needs the email.
  const validateForMode = () => {
    if (mode === "password") return form.validateAll();
    const msg = validateEmail(values.email);
    form.setErrors({ email: msg });
    if (msg) {
      requestAnimationFrame(() => document.getElementById("login-email")?.focus());
      return false;
    }
    return true;
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    if (!validateForMode()) return;
    setLoading(true);
    await delay(900);
    setLoading(false);
    if (mode === "magic") {
      setLinkSentTo(values.email.trim());
      return;
    }
    // Mock: no backend. A single sentinel password demonstrates the error state.
    if (values.password === "wrong-password") {
      setServerError(
        "That email and password don't match an account. Check for typos, or reset your password. Accounts lock for 15 minutes after 5 failed attempts.",
      );
      return;
    }
    router.push("/overview");
  }

  function switchMode(next: Mode) {
    setMode(next);
    setServerError(null);
    form.setErrors({});
  }

  if (linkSentTo) {
    return (
      <AuthCard
        title="Check your inbox"
        after={
          <>
            Nothing after a couple of minutes? Check spam for a message from login@tender.example, then{" "}
            <button type="button" className="prose-link font-semibold text-accent" onClick={() => setLinkSentTo(null)}>
              send another link
            </button>
            .
          </>
        }
      >
        <div role="status" className="flex items-start gap-3">
          <CheckCircle2 size={20} strokeWidth={1.5} absoluteStrokeWidth aria-hidden className="mt-0.5 shrink-0 text-success" />
          <p className="type-body text-text-1">
            We sent a sign-in link to <strong className="font-semibold">{linkSentTo}</strong>. It works once and
            expires in 15 minutes.
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Sign in to Tender"
      after={
        <>
          <p>
            New here?{" "}
            <Link href="/book-demo" className="prose-link">
              Book a demo
            </Link>{" "}
            or start your 14-day trial from the{" "}
            <Link href="/pricing" className="prose-link">
              pricing page
            </Link>
            .
          </p>
          <p className="mt-3 type-caption text-text-3">
            Single sign-on (SAML) is available on the Enterprise plan. We will never post to SAM.gov on your behalf.
          </p>
        </>
      }
    >
      <OAuthButtons />
      <div className="my-6">
        <OrRule />
      </div>

      <form noValidate onSubmit={onSubmit} className="space-y-5" aria-describedby={serverError ? "login-server-error" : undefined}>
        {serverError ? (
          <div id="login-server-error" role="alert" className="rounded-r3 border border-danger-border bg-chip-danger-bg px-4 py-3">
            <p className="type-body-s flex items-start gap-2 text-text-1">
              <AlertTriangle size={16} strokeWidth={1.5} absoluteStrokeWidth aria-hidden className="mt-px shrink-0 text-danger" />
              <span>{serverError}</span>
            </p>
          </div>
        ) : null}

        {form.submitted && mode === "password" ? (
          <ErrorSummary errors={form.errorList} idPrefix="login" labels={{ email: "Work email", password: "Password" }} />
        ) : null}

        <Field
          id="login-email"
          name="email"
          label="Work email"
          required
          type="email"
          autoComplete="email"
          inputMode="email"
          value={values.email}
          error={errors.email}
          onValue={(v) => form.setValue("email", v)}
          onBlurField={() => form.blur("email")}
        />

        {mode === "password" ? (
          <Field
            id="login-password"
            name="password"
            label="Password"
            required
            type="password"
            autoComplete="current-password"
            value={values.password}
            error={errors.password}
            onValue={(v) => form.setValue("password", v)}
            onBlurField={() => form.blur("password")}
            labelAside={
              <Link href="/forgot-password" className="type-caption prose-link">
                Forgot password?
              </Link>
            }
          />
        ) : (
          <p className="type-body-s text-text-2">
            We email you a one-time link. No password needed on this device.
          </p>
        )}

        <PrimaryButton type="submit" loading={loading} className="mt-1 w-full">
          {mode === "password" ? (loading ? "Signing in" : "Sign in") : loading ? "Sending link" : "Email me a sign-in link"}
        </PrimaryButton>
      </form>

      <p className="type-body-s mt-5 text-center text-text-2">
        {mode === "password" ? (
          <button type="button" onClick={() => switchMode("magic")} className="prose-link font-semibold text-accent">
            Email me a sign-in link instead
          </button>
        ) : (
          <button type="button" onClick={() => switchMode("password")} className="prose-link font-semibold text-accent">
            Use a password instead
          </button>
        )}
      </p>
      <p className="type-body-s mt-3 text-center text-text-2">
        New to Tender?{" "}
        <Link href="/signup" className="prose-link font-semibold text-accent">
          Create an account
        </Link>
      </p>
    </AuthCard>
  );
}
