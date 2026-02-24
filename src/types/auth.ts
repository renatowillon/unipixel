export type UserRole = "USER" | "ADMIN";

export type JwtPayload = {
  sub: string;
  email: string;
  role: UserRole;
};
