import type {
  LoginRequest,
  LoginResponse,
  User,
  Job,
  JobFormData,
  Subsidiary,
  SubsidiaryFormData,
  Category,
  CategoryFormData,
  Application,
  ApplicationStatus,
  DashboardStats,
} from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api').replace(/\/$/, '');
const API_ORIGIN = API_BASE_URL.replace(/\/api$/, '');

function resolveUploadUrl(url?: string | null): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? url : `/${url}`}`;
}

function normalizeApplication(app: Application): Application {
  return {
    ...app,
    resume_url: resolveUploadUrl(app.resume_url),
    cover_letter_url: resolveUploadUrl(app.cover_letter_url),
    certificate_urls: (app.certificate_urls || [])
      .map((url) => resolveUploadUrl(url))
      .filter(Boolean) as string[],
  };
}

function normalizeJobPayload(data: Partial<JobFormData>) {
  return {
    ...data,
    deadline: data.deadline || null,
  };
}

function getToken(): string | null {
  return localStorage.getItem('access_token');
}

function setToken(token: string): void {
  localStorage.setItem('access_token', token);
}

function removeToken(): void {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    removeToken();
    window.location.href = '/admin/login';
    throw new Error('Unauthorized');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// Auth API
export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    setToken(response.access_token);
    localStorage.setItem('refresh_token', response.refresh_token);
    return response;
  },

  me: async (): Promise<User> => {
    return request<User>('/auth/me');
  },

  logout: () => {
    removeToken();
    window.location.href = '/admin/login';
  },
};

// Dashboard API
export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    return request<DashboardStats>('/admin/dashboard');
  },
};

// Jobs API
export const jobsApi = {
  list: async (): Promise<Job[]> => {
    return request<Job[]>('/admin/jobs');
  },

  get: async (id: string): Promise<Job> => {
    return request<Job>(`/admin/jobs/${id}`);
  },

  create: async (data: JobFormData): Promise<Job> => {
    return request<Job>('/admin/jobs', {
      method: 'POST',
      body: JSON.stringify(normalizeJobPayload(data)),
    });
  },

  update: async (id: string, data: Partial<JobFormData>): Promise<Job> => {
    return request<Job>(`/admin/jobs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(normalizeJobPayload(data)),
    });
  },

  delete: async (id: string): Promise<void> => {
    return request<void>(`/admin/jobs/${id}`, {
      method: 'DELETE',
    });
  },
};

// Subsidiaries API
export const subsidiariesApi = {
  list: async (): Promise<Subsidiary[]> => {
    return request<Subsidiary[]>('/admin/subsidiaries');
  },

  create: async (data: SubsidiaryFormData): Promise<Subsidiary> => {
    return request<Subsidiary>('/admin/subsidiaries', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: string, data: Partial<SubsidiaryFormData>): Promise<Subsidiary> => {
    return request<Subsidiary>(`/admin/subsidiaries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: string): Promise<void> => {
    return request<void>(`/admin/subsidiaries/${id}`, {
      method: 'DELETE',
    });
  },
};

// Categories API
export const categoriesApi = {
  list: async (): Promise<Category[]> => {
    return request<Category[]>('/admin/categories');
  },

  create: async (data: CategoryFormData): Promise<Category> => {
    return request<Category>('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: string, data: Partial<CategoryFormData>): Promise<Category> => {
    return request<Category>(`/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: string): Promise<void> => {
    return request<void>(`/admin/categories/${id}`, {
      method: 'DELETE',
    });
  },
};

// Applications API
export const applicationsApi = {
  list: async (): Promise<Application[]> => {
    const apps = await request<Application[]>('/admin/applications');
    return apps.map(normalizeApplication);
  },

  updateStatus: async (id: string, status: ApplicationStatus): Promise<Application> => {
    const app = await request<Application>(`/admin/applications/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
    return normalizeApplication(app);
  },
};

export { getToken, setToken, removeToken };
