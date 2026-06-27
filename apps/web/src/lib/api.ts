// ===========================================
// API Client
// ===========================================

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ERROR_CODES } from '@voice-screening/shared';
import toast from 'react-hot-toast';

// ===========================================
// API Configuration
// ===========================================

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// ===========================================
// Create API Instance
// ===========================================

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ===========================================
// Request Interceptor
// ===========================================

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Add token to request if available
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// ===========================================
// Response Interceptor
// ===========================================

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    // Handle specific error cases
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('token');
          window.location.href = '/login';
          break;
        case 403:
          // Forbidden
          toast.error(data?.error?.message || 'Access forbidden');
          break;
        case 404:
          // Not Found
          toast.error(data?.error?.message || 'Resource not found');
          break;
        case 422:
        case 400:
          // Validation Error
          if (data?.error?.errors) {
            // Show first error
            const firstError = data.error.errors[0];
            toast.error(firstError.message || 'Validation failed');
          } else {
            toast.error(data?.error?.message || 'Bad request');
          }
          break;
        case 429:
          // Too Many Requests
          toast.error('Too many requests. Please try again later.');
          break;
        case 500:
        default:
          // Server Error
          toast.error(data?.error?.message || 'Something went wrong');
      }
    } else if (error.request) {
      // Network Error
      toast.error('Network error. Please check your connection.');
    } else {
      // Other Error
      toast.error('An unexpected error occurred');
    }

    return Promise.reject(error);
  }
);

// ===========================================
// API Helper Functions
// ===========================================

/**
 * Generic GET request
 */
export async function get<T>(url: string, params?: any, config?: any): Promise<T> {
  const response = await api.get<T>(url, { params, ...config });
  return response.data;
}

/**
 * Generic POST request
 */
export async function post<T>(url: string, data?: any, config?: any): Promise<T> {
  const response = await api.post<T>(url, data, config);
  return response.data;
}

/**
 * Generic PUT request
 */
export async function put<T>(url: string, data?: any, config?: any): Promise<T> {
  const response = await api.put<T>(url, data, config);
  return response.data;
}

/**
 * Generic PATCH request
 */
export async function patch<T>(url: string, data?: any, config?: any): Promise<T> {
  const response = await api.patch<T>(url, data, config);
  return response.data;
}

/**
 * Generic DELETE request
 */
export async function del<T>(url: string, config?: any): Promise<T> {
  const response = await api.delete<T>(url, config);
  return response.data;
}

// ===========================================
// Export
// ===========================================

export { api as default, API_BASE_URL };
