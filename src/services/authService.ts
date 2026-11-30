import { loginPageFixture } from "@/data/authLogin";
import {
  PORTAL_ROLE_ROUTES,
  isPortalRole,
  type LoginCredentials,
  type LoginErrorCode,
  type LoginPageData,
  type LoginResult,
  type PortalRole,
} from "@/types/auth";

const AUTH_LOGIN_ENDPOINT = "/api/auth/login";

/** Loads static presentation metadata for the universal /login route. */
export async function getLoginPageData(): Promise<LoginPageData> {
  return structuredClone(loginPageFixture);
}

/** Validates a relative path candidate to prevent open redirects. */
function isSafeRelativePath(path: string | undefined): path is string {
  return Boolean(path && path.startsWith("/") && !path.startsWith("//"));
}

/** Resolves the post-login destination from returnTo, backend redirectPath, or PortalRole defaults. */
export function resolvePostLoginRedirect(
  role: PortalRole,
  redirectPath?: string,
  returnTo?: string,
): string {
  if (isSafeRelativePath(returnTo) && !returnTo.startsWith("/login")) {
    return returnTo;
  }
  if (isSafeRelativePath(redirectPath)) {
    return redirectPath;
  }
  return PORTAL_ROLE_ROUTES[role];
}

function isErrorCode(value: unknown): value is LoginErrorCode {
  return (
    value === "invalid_credentials" ||
    value === "validation_error" ||
    value === "account_locked" ||
    value === "auth_service_unavailable" ||
    value === "network_error"
  );
}

/**
 * Backend authentication seam for /login.
 * Submits email/password credentials; the backend identifies whether the account belongs to
 * an employer, employee, therapist, group practice manager, or admin and returns its target route.
 */
export async function authenticateUser(
  credentials: LoginCredentials,
  options?: { signal?: AbortSignal },
): Promise<LoginResult> {
  try {
    const response = await fetch(AUTH_LOGIN_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        email: credentials.email.trim(),
        password: credentials.password,
        rememberMe: credentials.rememberMe,
        returnTo: isSafeRelativePath(credentials.returnTo)
          ? credentials.returnTo
          : undefined,
      }),
      signal: options?.signal,
    });

    if (response.status === 404 || response.status === 405) {
      return {
        ok: false,
        code: "auth_service_unavailable",
        message:
          "Authentication service endpoint (/api/auth/login) is not connected yet. Once connected, your role and portal will resolve automatically.",
      };
    }

    const contentType = response.headers.get("content-type") ?? "";
    const payload = contentType.includes("application/json")
      ? ((await response.json()) as Record<string, unknown>)
      : null;

    if (!response.ok) {
      const code = isErrorCode(payload?.code)
        ? payload.code
        : response.status === 401 || response.status === 403
          ? "invalid_credentials"
          : "auth_service_unavailable";
      const message =
        typeof payload?.message === "string" && payload.message.trim().length > 0
          ? payload.message
          : response.status === 401
            ? "Invalid email or password. Please check your credentials and try again."
            : "Unable to sign in right now. Please try again in a moment.";

      return { ok: false, code, message };
    }

    const role = payload?.role;
    const rawUser =
      payload?.user && typeof payload.user === "object"
        ? (payload.user as Record<string, unknown>)
        : null;

    if (!isPortalRole(role)) {
      return {
        ok: false,
        code: "auth_service_unavailable",
        message:
          "Authentication succeeded but no valid portal role was returned by the server.",
      };
    }

    const redirectPath = resolvePostLoginRedirect(
      role,
      typeof payload?.redirectPath === "string"
        ? payload.redirectPath
        : undefined,
      credentials.returnTo,
    );

    return {
      ok: true,
      data: {
        authenticated: true,
        role,
        redirectPath,
        user: {
          id: typeof rawUser?.id === "string" ? rawUser.id : "",
          email:
            typeof rawUser?.email === "string"
              ? rawUser.email
              : credentials.email.trim(),
          displayName:
            typeof rawUser?.displayName === "string"
              ? rawUser.displayName
              : credentials.email.trim(),
          role,
        },
      },
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return {
        ok: false,
        code: "network_error",
        message: "Sign-in request was cancelled.",
      };
    }

    return {
      ok: false,
      code: "network_error",
      message:
        "Unable to reach the authentication server. Please verify your connection and try again.",
    };
  }
}
