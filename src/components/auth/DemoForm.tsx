"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ErrorSummary, Field, PrimaryButton } from "./Field";
import { delay, useSimpleForm, validateEmail } from "./useSimpleForm";

const validators = {
  name: (v: string) => {
    const t = v.trim();
    if (!t) return "Enter your full name.";
    if (t.length < 2) return "Enter your full name, first and last.";
    return undefined;
  },
  email: (v: string) => {
    const base = validateEmail(v);
    if (base) return base;
    if (/@(gmail|yahoo|hotmail|outlook|icloud|aol)\./i.test(v)) {
      return "Use your work email so we can match you to your firm. Personal addresses can't be used for demos.";
    }
    return undefined;
  },
  phone: (v: string) => {
    const t = v.trim();
    if (!t) return "Enter a phone number we can reach you on.";
    if (!/^[\d\s().+-]+$/.test(t)) return "Phone numbers can include digits, spaces, parentheses, plus, and hyphens only.";
    const digits = t.replace(/\D/g, "");
    const national = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
    if (national.length !== 10) return "Enter a 10-digit US number, for example (918) 555-0142.";
    return undefined;
  },
};

const LABELS = { name: "Full name", email: "Work email", phone: "Phone" };

export function DemoForm() {
  const router = useRouter();
  const form = useSimpleForm("demo", { name: "", email: "", phone: "" }, validators);
  const [loading, setLoading] = useState(false);
  const { values, errors } = form;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.validateAll()) return;
    setLoading(true);
    await delay(900);
    router.push("/thank-you");
  }

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-5" aria-label="Book a demo">
      {form.submitted ? <ErrorSummary errors={form.errorList} idPrefix="demo" labels={LABELS} /> : null}
      <Field
        id="demo-name"
        name="name"
        label="Full name"
        required
        autoComplete="name"
        value={values.name}
        error={errors.name}
        onValue={(v) => form.setValue("name", v)}
        onBlurField={() => form.blur("name")}
      />
      <Field
        id="demo-email"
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
      <Field
        id="demo-phone"
        name="phone"
        label="Phone"
        required
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        helper="Only used to confirm the time of your demo."
        value={values.phone}
        error={errors.phone}
        onValue={(v) => form.setValue("phone", v)}
        onBlurField={() => form.blur("phone")}
      />
      <PrimaryButton type="submit" loading={loading} className="w-full">
        {loading ? "Sending request" : "Request a demo"}
      </PrimaryButton>
    </form>
  );
}
