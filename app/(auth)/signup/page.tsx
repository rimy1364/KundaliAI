import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Sign up — Kundali AI",
};

export default function SignupPage() {
  return <SignupForm />;
}
