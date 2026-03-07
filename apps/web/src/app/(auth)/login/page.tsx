"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@konnekt/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/stores/auth.store";
import { API_URL } from "@/lib/fetch-with-auth";
import { useTranslations } from "next-intl";

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const setAuthenticated = useAuthStore((s) => s.setAuthenticated);
  const t = useTranslations("auth");

  const {
    register,
    handleSubmit,
    setError: setFormError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginInput) {
    try {
      const res = await fetch(`${API_URL}/api/v1/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        setFormError("root", {
          message: json.detail ?? json.message ?? "Login failed",
        });
        return;
      }
      if (json.user) {
        setUser(json.user);
        setAuthenticated(true);
        router.push("/");
        router.refresh();
      } else {
        setFormError("root", { message: "Invalid response" });
      }
    } catch {
      setFormError("root", { message: "Network error" });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[20px] font-semibold text-text-primary">{t("loginTitle")}</h1>
        <p className="mt-1 text-[12.5px] text-text-secondary">
          {t("loginDescription")}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        {errors.root && (
          <div className="rounded-md bg-error/10 px-3 py-2 text-[12px] text-error">
            {errors.root.message}
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="email">{t("email")}</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-[11px] text-error">{errors.email.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">{t("password")}</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-[11px] text-error">{errors.password.message}</p>
          )}
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? t("signingIn") : t("signIn")}
        </Button>
      </form>

      <p className="text-center text-[12px] text-text-tertiary">
        {t("noAccount")}{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">{t("createOne")}</Link>
      </p>
    </div>
  );
}
