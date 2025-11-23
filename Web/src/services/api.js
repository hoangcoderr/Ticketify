import { APP_CONFIG } from '../utils/constants';
import { getToken, logout } from './authService';

class ApiClient {
  constructor(baseURL = APP_CONFIG.API_BASE_URL) {
    this.baseURL = baseURL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    // Get token for authenticated requests
    const token = getToken();
    
    // Debug: Log token status (remove in production)
    if (process.env.NODE_ENV === 'development') {
      console.log('[API] Request to:', endpoint);
      console.log('[API] Token exists:', !!token);
      if (token) {
        console.log('[API] Token length:', token.length);
      }
    }
    
    const isFormData = options && options.body instanceof FormData;
    
    // Helper function to sanitize header value to ISO-8859-1 compatible
    // Headers API only accepts ISO-8859-1 characters (0x00-0xFF)
    // For safety, we'll only allow ASCII printable characters (0x20-0x7E) plus some control chars
    const sanitizeHeaderValue = (value) => {
      if (value == null) return '';
      const str = String(value);
      // Remove any characters outside ISO-8859-1 range (0x00-0xFF)
      // But be more permissive: allow ASCII (0x00-0x7F) and Latin-1 supplement (0x80-0xFF)
      // However, to be safe with Headers API, we'll only keep ASCII printable + space
      return str.replace(/[^\x20-\x7E]/g, '');
    };
    
    // Helper to sanitize header name (must be ASCII)
    const sanitizeHeaderName = (name) => {
      if (!name) return '';
      return String(name).replace(/[^\x20-\x7E]/g, '');
    };
    
    // Build headers as plain object first, then convert to Headers
    // This allows us to validate before creating Headers object
    const headersObj = {};
    
    // Add Authorization header if token exists
    if (token) {
      const cleanToken = sanitizeHeaderValue(token);
      if (cleanToken) {
        headersObj['Authorization'] = `Bearer ${cleanToken}`;
      }
    }
    
    // Add Content-Type header if not FormData
    if (!isFormData) {
      headersObj['Content-Type'] = 'application/json';
    }
    
    // Add any custom headers from options
    if (options.headers) {
      // Handle both Headers object and plain object
      if (options.headers instanceof Headers) {
        options.headers.forEach((value, key) => {
          const cleanKey = sanitizeHeaderName(key);
          const cleanValue = sanitizeHeaderValue(value);
          if (cleanKey && cleanValue !== null && cleanValue !== undefined && cleanValue !== '') {
            headersObj[cleanKey] = cleanValue;
          }
        });
      } else {
        // Plain object - sanitize both keys and values
        Object.entries(options.headers).forEach(([key, value]) => {
          if (value != null) {
            const cleanKey = sanitizeHeaderName(key);
            const cleanValue = sanitizeHeaderValue(value);
            if (cleanKey && cleanValue !== null && cleanValue !== undefined && cleanValue !== '') {
              headersObj[cleanKey] = cleanValue;
            }
          }
        });
      }
    }
    
    // Now create Headers object from sanitized plain object
    const headers = new Headers();
    Object.entries(headersObj).forEach(([key, value]) => {
      try {
        headers.set(key, value);
      } catch (e) {
        console.warn(`[API] Failed to set header "${key}":`, e.message);
        // Skip invalid headers
      }
    });
    
    const config = { ...options, headers };

    try {
      const response = await fetch(url, config);
      
      // Handle 401 Unauthorized - token expired or invalid
      // KHÔNG logout nếu là login endpoint (401 từ login = invalid credentials)
      const isLoginEndpoint = endpoint.includes('/auth/login');
      
      if (response.status === 401 && !isLoginEndpoint) {
        // Auto logout on 401 (chỉ khi không phải login endpoint)
        logout();
        // Dispatch event to notify components
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
        throw {
          response: {
            status: 401,
            data: { description: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!' }
          }
        };
      }
      
      // Parse response body
      let data;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }
      
      // Throw error for non-ok responses
      if (!response.ok) {
        throw {
          response: {
            status: response.status,
            statusText: response.statusText,
            data: data
          },
          message: data?.description || `HTTP error! status: ${response.status}`
        };
      }
      
      return data;
    } catch (error) {
      // Re-throw if it's already our formatted error
      if (error.response) {
        throw error;
      }
      
      // Handle network errors
      console.error('API request failed:', error);
      throw {
        message: error.message || 'Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng!',
        isNetworkError: true
      };
    }
  }

  get(endpoint, options = {}) {
    // Handle query params for GET requests
    let url = endpoint;
    if (options.params) {
      const queryString = new URLSearchParams();
      Object.entries(options.params).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          queryString.append(key, value);
        }
      });
      const queryStr = queryString.toString();
      if (queryStr) {
        url = `${endpoint}?${queryStr}`;
      }
      // Remove params from options to avoid passing to fetch
      const { params, ...restOptions } = options;
      return this.request(url, { ...restOptions, method: 'GET' });
    }
    return this.request(url, { ...options, method: 'GET' });
  }

  post(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  put(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();
