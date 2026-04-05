/**
 * Unified API Client for Exam AI
 * Centralizes authentication and fetch logic.
 */

// Force 127.0.0.1 for local dev on Windows to avoid IPv6 resolution blocks (localhost -> ::1)
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    // Ensure trailing slash for FastAPI routes to avoid 307 redirects (CORS-sensitive)
    const normalizedEndpoint = endpoint.endsWith("/") ? endpoint : `${endpoint}/`;

    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

    const headers: Record<string, string> = {
        ...(token ? { "Authorization": `Bearer ${token}` } : {}),
    };

    // Only set application/json if no body or body isn't FormData
    if (!(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    const finalHeaders = {
        ...headers,
        ...options.headers,
    };

    const response = await fetch(`${BASE_URL}${normalizedEndpoint}`, {
        ...options,
        headers: finalHeaders,
    });

    if (!response.ok) {
        if (response.status === 401) {
            // Automatically log out user if token expires
            if (typeof window !== "undefined") {
                localStorage.removeItem("token");
                localStorage.removeItem("userRole");
                window.location.href = "/login";
            }
        }
        let errorData;
        try {
            errorData = await response.json();
        } catch {
            errorData = { detail: "An unknown error occurred" };
        }
        throw new Error(errorData.detail || `Request failed with status ${response.status}`);
    }

    return response.json() as Promise<T>;
}

export const api = {
    get: <T>(endpoint: string, options?: RequestInit) =>
        apiRequest<T>(endpoint, { ...options, method: "GET" }),
    
    post: <T>(endpoint: string, body: any, options?: RequestInit) =>
        apiRequest<T>(endpoint, {
            ...options,
            method: "POST",
            body: body instanceof FormData ? body : JSON.stringify(body),
            // Let the browser set Content-Type for FormData
            headers: body instanceof FormData ? { ...options?.headers } : { ...options?.headers, "Content-Type": "application/json" }
        }),
    
    put: <T>(endpoint: string, body: any, options?: RequestInit) =>
        apiRequest<T>(endpoint, {
            ...options,
            method: "PUT",
            body: JSON.stringify(body),
        }),
    
    delete: <T>(endpoint: string, options?: RequestInit) =>
        apiRequest<T>(endpoint, { ...options, method: "DELETE" }),
};
