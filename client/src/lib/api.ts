import { API_BASE_URL } from './config';

// Standard API response types
interface ApiSuccessResponse<T> {
    success: true;
    data: T;
    message?: string;
    count?: number;
}

interface ApiErrorResponse {
    success: false;
    error: string;
    message?: string;
}

type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

// Helper to handle API responses
async function handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    const json = await response.json();
    return json as ApiResponse<T>;
}

// Helper to make API calls
async function apiCall<T>(url: string, options?: RequestInit): Promise<ApiResponse<T>> {
    const response = await fetch(url, options);
    return handleResponse<T>(response);
}

export const api = {
    // Manufacturers
    getManufacturers: () => apiCall(`${API_BASE_URL}/manufacturers`),
    getManufacturer: (id: string) => apiCall(`${API_BASE_URL}/manufacturers/${id}`),
    createManufacturer: (data: unknown) =>
        apiCall(`${API_BASE_URL}/manufacturers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        }),
    updateManufacturer: (id: string, data: unknown) =>
        apiCall(`${API_BASE_URL}/manufacturers/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        }),
    deleteManufacturer: (id: string) =>
        apiCall(`${API_BASE_URL}/manufacturers/${id}`, { method: 'DELETE' }),

    // Products
    getProducts: (params?: { active?: boolean; manufacturerId?: string }) => {
        const query = new URLSearchParams();
        if (params?.active) query.set('active', 'true');
        if (params?.manufacturerId) query.set('manufacturerId', params.manufacturerId);
        return apiCall(`${API_BASE_URL}/products?${query}`);
    },
    getProduct: (id: string) => apiCall(`${API_BASE_URL}/products/${id}`),
    createProduct: (data: unknown) =>
        apiCall(`${API_BASE_URL}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        }),
    updateProduct: (id: string, data: unknown) =>
        apiCall(`${API_BASE_URL}/products/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        }),
    deleteProduct: (id: string) =>
        apiCall(`${API_BASE_URL}/products/${id}`, { method: 'DELETE' }),
};

// Export API_BASE_URL for use in other files
export { API_BASE_URL };
