"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { api, toFormError } from "@/services/api";
import {
  PasswordField,
  FormMessage,
  SubmitButton,
} from "@/components/form/FormFields";

const resetSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "One uppercase letter")
      .regex(/[0-9]/, "One number"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export default function ResetPasswordForm({ token = "", email = "" }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetSchema),
    mode: "onTouched",
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  if (!token || !email) {
    return (
      <FormMessage>
        This reset link is incomplete.{" "}
        <Link href="/forgot-password">Request a new one</Link>.
      </FormMessage>
    );
  }

  async function onSubmit(values) {
    try {
      await api("/api/auth/reset-password", {
        method: "POST",
        body: { email, token, newPassword: values.newPassword },
      });
      router.push("/login");
    } catch (err) {
      setError("root", { message: toFormError(err).error });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormMessage>{errors.root?.message}</FormMessage>

      <PasswordField
        id="newPassword"
        label="New password"
        placeholder="New password"
        autoComplete="new-password"
        error={errors.newPassword}
        {...register("newPassword")}
      />

      <PasswordField
        id="confirmPassword"
        label="Confirm password"
        placeholder="Confirm password"
        autoComplete="new-password"
        error={errors.confirmPassword}
        {...register("confirmPassword")}
      />

      <SubmitButton disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Reset password"}
      </SubmitButton>
    </form>
  );
}
