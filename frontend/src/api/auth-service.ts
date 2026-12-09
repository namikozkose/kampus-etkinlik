import { api } from "./client";
import type { User } from "../types/user";

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

// POST /auth/register → { _id, name, email }
export async function register(body: RegisterData): Promise<User> {
  const { data } = await api.post<User>("/auth/register", body);
  return data;
}

// POST /auth/login → { token, user }
export async function login(email: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>("/auth/login", { email, password });
  return data;
}

// GET /auth/me → token sahibi
export async function getCurrentUser(): Promise<User> {
  const { data } = await api.get<User>("/auth/me");
  return data;
}
