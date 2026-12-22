export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface RegisterRequestDto {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}

export interface UserDto {
  name?: string;
  email?: string;
  role?: string;
}

export interface AuthResponseDto {
  message?: string;
  token?: string;
  user?: UserDto;
}
