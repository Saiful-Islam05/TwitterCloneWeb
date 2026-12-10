"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api, toFormError } from "@/services/api";
import {
  TextField,
  FormMessage,
  SubmitButton,
} from "@/components/form/FormFields";

const forgotSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
});

export default function ForgotPasswordForm() {
  const [sentMessage, setSentMessage] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotSchema),
    mode: "onTouched",
    defaultValues: { email: "" },
  });

  async function onSubmit(values) {
    setSentMessage("");
    try {
      const data = await api("/api/auth/forgot-password", {
        method: "POST",
        body: values,
      });
      setSentMessage(
        data?.message ?? "If an account exists, a reset link has been sent.",
      );
    } catch (err) {
      setError("root", { message: toFormError(err).error });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormMessage>{errors.root?.message}</FormMessage>
      {sentMessage && <FormMessage type="success">{sentMessage}</FormMessage>}

      <TextField
        id="email"
        label="Email"
        placeholder="Email"
        autoComplete="email"
        error={errors.email}
        {...register("email")}
      />

      <SubmitButton disabled={isSubmitting}>
        {isSubmitting ? "Sending..." : "Send reset link"}
      </SubmitButton>
    </form>
  );
}
