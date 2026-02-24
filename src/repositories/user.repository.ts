import type { User } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const userRepository = {
  findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  },

  findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  },

  create(input: {
    name: string;
    email: string;
    passwordHash: string;
    role?: "USER" | "ADMIN";
  }): Promise<User> {
    return prisma.user.create({ data: input });
  },

  updateById(
    id: string,
    input: {
      name?: string;
      email?: string;
    },
  ): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: input,
    });
  },
};
