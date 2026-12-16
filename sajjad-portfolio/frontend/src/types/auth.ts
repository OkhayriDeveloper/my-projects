export interface Admin {
  id: number;
  name: string;
  email: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  admin: Admin;
}

export interface AdminProfileResponse {
  success: boolean;
  data: Admin & {
    createdAt: string;
  };
}