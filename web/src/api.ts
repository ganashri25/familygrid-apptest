export const API_BASE_URL = 'http://localhost:8080/api/v1';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  isActive: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
  message: string;
}

export interface FamilyMember {
  id: string;
  ownerUserId: string;
  fullName: string;
  relationship: string;
  dateOfBirth?: string | null;
}

export interface Measurement {
  id: string;
  familyMemberId: string;
  category: string;
  value: number;
  unit: string;
  measuredAt: string;
}

export interface Brand {
  id: string;
  name: string;
  websiteUrl?: string | null;
  category?: string | null;
}

export interface Size {
  id: string;
  familyMemberId: string;
  brandId?: string | null;
  itemType: string;
  sizeLabel: string;
  fitFeedback: string;
}

export interface Purchase {
  id: string;
  familyMemberId: string;
  itemName: string;
  price: number;
  currency: string;
  storeName?: string | null;
  purchasedAt: string;
}

export interface Note {
  id: string;
  authorUserId: string;
  familyMemberId?: string | null;
  title: string;
  body: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function friendlyErrorMessage(status: number, serverMessage?: string): string {
  if (serverMessage && !/exception|sql|stack|hikari|jdbc/i.test(serverMessage)) {
    return serverMessage;
  }
  switch (status) {
    case 400:
      return 'Please check your input and try again.';
    case 401:
      return 'Your session has expired. Please sign in again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested item could not be found.';
    case 409:
      return 'This record already exists.';
    case 500:
    case 502:
    case 503:
      return 'Something went wrong on our server. Please try again in a moment.';
    default:
      return 'Unable to complete your request. Please try again.';
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('familygrid_jwt');
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError('Unable to reach the server. Please check your connection and try again.', 0);
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(friendlyErrorMessage(res.status, data.message), res.status);
  }
  return data as T;
}

export const authApi = {
  signup: (fullName: string, email: string, password: string) =>
    request<AuthResponse>('/auth/signup', { method: 'POST', body: JSON.stringify({ fullName, email, password }) }),
  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  forgotPassword: (email: string) =>
    request<{ message: string; resetToken?: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (token: string, newPassword: string) =>
    request<{ message: string }>('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, newPassword }) }),
  logout: () => request<{ message: string }>('/auth/logout', { method: 'POST' }),
  me: () => request<AuthUser>('/auth/me'),
  updateProfile: (fullName: string, email: string) =>
    request<AuthUser>('/auth/me', { method: 'PUT', body: JSON.stringify({ fullName, email }) }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ message: string }>('/auth/change-password', { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) }),
  deleteAccount: () => request<{ message: string }>('/auth/me', { method: 'DELETE' }),
};

export const fgApi = {
  getMembers: () => request<FamilyMember[]>('/family-members'),
  createMember: (payload: { ownerUserId: string; fullName: string; relationship: string; dateOfBirth?: string | null }) =>
    request<FamilyMember>('/family-members', { method: 'POST', body: JSON.stringify(payload) }),
  updateMember: (id: string, payload: { fullName: string; relationship: string; dateOfBirth?: string | null }) =>
    request<FamilyMember>(`/family-members/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteMember: (id: string) => request<void>(`/family-members/${id}`, { method: 'DELETE' }),

  getMeasurements: () => request<Measurement[]>('/measurements'),
  createMeasurement: (payload: { familyMemberId: string; category: string; value: number; unit: string; measuredAt?: string }) =>
    request<Measurement>('/measurements', { method: 'POST', body: JSON.stringify(payload) }),
  updateMeasurement: (id: string, payload: { category: string; value: number; unit: string; measuredAt?: string }) =>
    request<Measurement>(`/measurements/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteMeasurement: (id: string) => request<void>(`/measurements/${id}`, { method: 'DELETE' }),
  getBrands: () => request<Brand[]>('/brands'),
  createBrand: (payload: { name: string; websiteUrl?: string; category?: string }) =>
    request<Brand>('/brands', { method: 'POST', body: JSON.stringify(payload) }),
  updateBrand: (id: string, payload: { name: string; websiteUrl?: string; category?: string }) =>
    request<Brand>(`/brands/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBrand: (id: string) => request<void>(`/brands/${id}`, { method: 'DELETE' }),

  getSizes: () => request<Size[]>('/sizes'),
  createSize: (payload: { familyMemberId: string; brandId?: string | null; itemType: string; sizeLabel: string; fitFeedback: string }) =>
    request<Size>('/sizes', { method: 'POST', body: JSON.stringify(payload) }),
  updateSize: (id: string, payload: { brandId?: string | null; itemType: string; sizeLabel: string; fitFeedback: string }) =>
    request<Size>(`/sizes/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSize: (id: string) => request<void>(`/sizes/${id}`, { method: 'DELETE' }),
  getPurchases: () => request<Purchase[]>('/purchases'),
  createPurchase: (payload: {
    familyMemberId: string;
    brandId?: string | null;
    sizeId?: string | null;
    itemName: string;
    price: number;
    currency: string;
    storeName?: string | null;
    purchasedAt?: string;
  }) => request<Purchase>('/purchases', { method: 'POST', body: JSON.stringify(payload) }),
  updatePurchase: (
    id: string,
    payload: {
      brandId?: string | null;
      sizeId?: string | null;
      itemName: string;
      price: number;
      currency: string;
      storeName?: string | null;
      purchasedAt?: string;
    }
  ) => request<Purchase>(`/purchases/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deletePurchase: (id: string) => request<void>(`/purchases/${id}`, { method: 'DELETE' }),

  getNotes: () => request<Note[]>('/notes'),
  createNote: (payload: { authorUserId: string; familyMemberId?: string | null; title: string; body: string }) =>
    request<Note>('/notes', { method: 'POST', body: JSON.stringify(payload) }),
  updateNote: (id: string, payload: { familyMemberId?: string | null; title: string; body: string }) =>
    request<Note>(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteNote: (id: string) => request<void>(`/notes/${id}`, { method: 'DELETE' }),
};
