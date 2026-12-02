import { convexAuthNextjsProxy, nextjsProxyRedirect } from "@/lib/auth-server";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/creations",
  "/settings",
  "/billing",
  "/onboarding",
  "/admin",
];

const AUTH_ROUTES = ["/sign-in", "/sign-up"];

export const proxy = convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isProtected) {
    const authed = await isAuthenticated();
    if (!authed) {
      const target = `/sign-in?redirect=${encodeURIComponent(pathname)}`;
      return nextjsProxyRedirect(request, target);
    }
  }

  const isAuthPage = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  if (isAuthPage) {
    const authed = await isAuthenticated();
    if (authed) {
      return nextjsProxyRedirect(request, "/dashboard");
    }
  }
});

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
