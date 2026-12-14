import type { Metadata } from "next";
import { SignupWizard } from "@/components/signup/Wizard";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Tell Tender where you bid, who you sell to, and what you do. We build a ranked feed of open solicitations.",
};

export default function SignupPage() {
  return <SignupWizard />;
}
