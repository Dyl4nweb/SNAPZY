"use client";

import { useCallback, useMemo, useState } from "react";
import { ConvexHttpClient } from "convex/browser";
import { useAuthActions, useAuthToken } from "@convex-dev/auth/react";
import { api } from "@convex/_generated/api";

export type AuthFlowError =
  | { error: "INVALID_EMAIL" }
  | { error: "EMAIL_TAKEN" }
  | { error: "USER_NOT_FOUND" }
  | { error: "ACCOUNT_SUSPENDED" }
  | { error: "INVALID_CREDENTIALS" }
  | { error: "PASSWORD_TOO_SHORT"; minimumLength: number }
  | { error: "PASSWORD_TOO_LONG"; maximumLength: number }
  | { error: "PASSWORD_HAS_SURROUNDING_WHITESPACE" }
  | { error: "PASSWORD_TOO_COMMON" }
  | { error: "RATE_LIMITED"; retryAfterMs: number }
  | { error: "INVALID_RESET_CODE" }
  | { error: "EXPIRED_RESET_CODE" }
  | { error: "OTHER_ERROR"; message: string };

export function formatAuthError(err: AuthFlowError): string {
  switch (err.error) {
    case "INVALID_EMAIL":
      return "Please enter a valid email address.";
    case "EMAIL_TAKEN":
      return "An account with this email already exists. Try signing in instead.";
    case "USER_NOT_FOUND":
      return "No account found for that email address.";
    case "ACCOUNT_SUSPENDED":
      return "This account has been suspended. Please contact SNAPZY support.";
    case "INVALID_CREDENTIALS":
      return "Incorrect email or password.";
    case "PASSWORD_TOO_SHORT":
      return `Password must be at least ${err.minimumLength} characters.`;
    case "PASSWORD_TOO_LONG":
      return `Password must be ${err.maximumLength} characters or fewer.`;
    case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
      return "Password cannot start or end with spaces.";
    case "PASSWORD_TOO_COMMON":
      return "Please choose a stronger, less common password.";
    case "RATE_LIMITED": {
      const seconds = Math.max(1, Math.ceil(err.retryAfterMs / 1000));
      return `Too many attempts. Please wait ${seconds}s and try again.`;
    }
    case "INVALID_RESET_CODE":
      return "That recovery code is invalid or has already been used.";
    case "EXPIRED_RESET_CODE":
      return "That recovery code has expired. Please request a new one.";
    case "OTHER_ERROR":
      return err.message;
  }
}

function useProxyClient() {
  const token = useAuthToken();
  return useMemo(() => {
    const client = new ConvexHttpClient("/auth/signin?path=", {
      skipConvexDeploymentUrlCheck: true,
    });
    if (token) {
      client.setAuth(token);
    }
    return client;
  }, [token]);
}

export function useEmailAuth() {
  const { setSession, signOut } = useAuthActions();
  const proxy = useProxyClient();
  const [pending, setPending] = useState(false);

  const signIn = useCallback(
    async (args: { email: string; password: string }) => {
      setPending(true);
      try {
        const res = await proxy.mutation(api.auth.signInWithEmailPassword, args);
        if (res.status === "complete") {
          await setSession(res.tokens);
          return { ok: true as const };
        }
        return { ok: false as const, message: formatAuthError(res.userError) };
      } catch (err) {
        return {
          ok: false as const,
          message:
            err instanceof Error ? err.message : "Unable to sign in right now.",
        };
      } finally {
        setPending(false);
      }
    },
    [proxy, setSession],
  );

  const signUp = useCallback(
    async (args: { email: string; password: string; name?: string }) => {
      setPending(true);
      try {
        const res = await proxy.mutation(api.auth.signUpWithEmailPassword, args);
        if (res.status === "complete") {
          await setSession(res.tokens);
          return { ok: true as const };
        }
        return { ok: false as const, message: formatAuthError(res.userError) };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (msg.includes("PASSWORD_TOO_COMMON")) {
          return {
            ok: false as const,
            message: formatAuthError({ error: "PASSWORD_TOO_COMMON" }),
          };
        }
        return {
          ok: false as const,
          message: msg || "Unable to create your account right now.",
        };
      } finally {
        setPending(false);
      }
    },
    [proxy, setSession],
  );

  const completeRecovery = useCallback(
    async (args: { resetCode: string; newPassword: string }) => {
      setPending(true);
      try {
        const res = await proxy.mutation(
          api.auth.completePasswordRecovery,
          args,
        );
        if (res.status === "complete") {
          await setSession(res.tokens);
          return { ok: true as const };
        }
        return { ok: false as const, message: formatAuthError(res.userError) };
      } catch (err) {
        return {
          ok: false as const,
          message:
            err instanceof Error
              ? err.message
              : "Unable to reset password right now.",
        };
      } finally {
        setPending(false);
      }
    },
    [proxy, setSession],
  );

  return {
    signIn,
    signUp,
    completeRecovery,
    signOut,
    pending,
  };
}
