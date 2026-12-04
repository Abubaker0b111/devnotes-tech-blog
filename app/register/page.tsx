import type { Metadata } from "next";
import AuthCard from "@/components/AuthCard";
import RegisterForm from "@/components/RegisterForm";

export const metadata: Metadata = {
  title: "Create an account | DevNotes",
  description: "Sign up for DevNotes to comment on and bookmark posts.",
};

export default function RegisterPage() {
  return (
    <AuthCard title="Create an account" subtitle="Join DevNotes to comment and save posts." footerText="Already have an account?" footerLinkLabel="Log in" footerHref="/login">
      <RegisterForm />
    </AuthCard>
  );
}
