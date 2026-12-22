export interface AuthUser {
  name: string;
  email: string;
  role?: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

export interface LoginParams {
  email: string;
  password: string;
}

export interface RegisterParams {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}
