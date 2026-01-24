export interface User {
  id: string;
  email: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface Service {
  id: string;
  name: string;
  url: string;
  headersJson?: any;
  frequencyMinutes: number;
  ntfyChannel?: string | null;
  isActive: boolean;
  lastCheckedAt?: string | null;
  lastStatus?: string | null;
  createdAt: string;
  updatedAt: string;
  nextDueAt?: string;
  totalChecks: number;
}

export interface ServiceCheck {
  id: string;
  serviceId: string;
  ok: boolean;
  latencyMs: number;
  statusCode?: number | null;
  errorText?: string | null;
  responseBody?: string | null;
  checkedAt: string;
  service?: {
    id: string;
    name: string;
    url: string;
  };
}

export interface CreateServiceData {
  name: string;
  url: string;
  headersJson?: any;
  frequencyMinutes: number;
  ntfyChannel?: string;
}

export interface UpdateServiceData extends Partial<CreateServiceData> {
  isActive?: boolean;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  token: string;
  password: string;
}
