import api from "./api";
import type {
  Admin,
  LoginPayload,
  LoginResponse,
} from "../types/auth";

export async function loginAdmin(
  payload: LoginPayload
): Promise<Admin> {
  const email = payload.email?.trim() ?? "";
  const password = payload.password;

  if (
    !email ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password !== "string" ||
    password.length === 0 ||
    password.length > 128
  ) {
    throw new Error("اطلاعات ورود نامعتبر است.");
  }

  const response = await api.post<LoginResponse>(
    "/auth/login",
    {
      email,
      password,
    }
  );

  const { token, admin } = response.data;

  if (
  typeof token !== "string" ||
  !token.trim() ||
  typeof admin !== "object" ||
  admin === null ||
  typeof admin.id !== "number" ||
  !Number.isInteger(admin.id) ||
  admin.id <= 0 ||
  typeof admin.email !== "string" ||
  typeof admin.name !== "string"
) {
  throw new Error("پاسخ احراز هویت معتبر نیست.");
}

  sessionStorage.setItem("adminToken", token);

  return admin;
}

export function logoutAdmin(): void {
  sessionStorage.removeItem("adminToken");
}

export function getAdminToken(): string | null {
  return sessionStorage.getItem("adminToken");
}