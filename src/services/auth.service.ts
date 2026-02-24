import bcrypt from "bcryptjs";
import { userRepository } from "@/repositories/user.repository";
import { signAccessToken } from "@/lib/auth";
import type { UserDTO } from "@/types/domain";

function toUserDTO(user: {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: Date;
}): UserDTO {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export const authService = {
  async register(input: {
    name: string;
    email: string;
    password: string;
  }): Promise<{ user: UserDTO; token: string }> {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw new Error("Email is already registered");
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const role: "ADMIN" | "USER" = input.email.endsWith("@admin.unipixel.local")
      ? "ADMIN"
      : "USER";

    const user = await userRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role,
    });

    const token = await signAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: toUserDTO(user),
      token,
    };
  },

  async login(input: {
    email: string;
    password: string;
  }): Promise<{ user: UserDTO; token: string }> {
    const user = await userRepository.findByEmail(input.email);
    if (!user) {
      throw new Error("Invalid credentials");
    }

    const isValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isValid) {
      throw new Error("Invalid credentials");
    }

    const token = await signAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: toUserDTO(user),
      token,
    };
  },

  async getUserById(userId: string): Promise<UserDTO> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    return toUserDTO(user);
  },

  async updateProfile(input: {
    userId: string;
    name: string;
    email: string;
  }): Promise<UserDTO> {
    const existing = await userRepository.findByEmail(input.email);
    if (existing && existing.id !== input.userId) {
      throw new Error("Email is already registered");
    }

    const user = await userRepository.updateById(input.userId, {
      name: input.name,
      email: input.email,
    });

    return toUserDTO(user);
  },
};
