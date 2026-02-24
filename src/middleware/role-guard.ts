export function isAdminRoute(pathname: string): boolean {
  return pathname.startsWith("/api/admin") || pathname.startsWith("/admin") || pathname.startsWith("/dashboard");
}

export function isAdminApiRoute(pathname: string): boolean {
  return pathname.startsWith("/api/admin");
}

export function isAdminPageRoute(pathname: string): boolean {
  return pathname.startsWith("/admin") || pathname.startsWith("/dashboard");
}

export function isAuthPageRoute(pathname: string): boolean {
  return pathname === "/login" || pathname === "/register";
}
