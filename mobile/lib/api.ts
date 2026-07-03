import { API_BASE_URL } from "@/config";

export class NetworkError extends Error {
  constructor(message = "No internet connection") {
    super(message);
    this.name = "NetworkError";
  }
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
  skipAuth?: boolean;
};

let getToken: (() => string | null) | null = null;
let onUnauthorized: (() => void) | null = null;
let isOnline: (() => boolean) | null = null;

export function configureApi(options: {
  getToken?: () => string | null;
  onUnauthorized?: () => void;
  isOnline?: () => boolean;
}) {
  if (options.getToken !== undefined) getToken = options.getToken;
  if (options.onUnauthorized !== undefined) onUnauthorized = options.onUnauthorized;
  if (options.isOnline !== undefined) isOnline = options.isOnline;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (isOnline && !isOnline()) {
    throw new NetworkError();
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const token = options.token ?? getToken?.() ?? null;
  if (token && !options.skipAuth) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new NetworkError();
  }

  const json = await res.json().catch(() => ({}));

  if (res.status === 401 && onUnauthorized) {
    onUnauthorized();
  }

  if (!res.ok) {
    throw new ApiError(json.error ?? "Request failed", res.status, json.code);
  }

  return json as T;
}
