"use client";
import { AccountPage } from "@/components/account/account-page";
import { AuthForm } from "@/components/account/auth-form";
import { useT } from "@/i18n/provider";

export default function LoginPage() {
  const t = useT();
  return (
    <AccountPage for="signed-out" title={t.account.signInTitle} bare>
      {() => <AuthForm />}
    </AccountPage>
  );
}
