import { axiosInstance } from './axiosInstance';

export interface GlobalSearchResult {
  type: 'donation' | 'user' | 'claim';
  id: string;
  title?: string;
  description?: string;
  category?: string;
  quantity?: number;
  unit?: string;
  status?: string;
  createdAt: string;
  donor?: any;
  donorId?: string;
  address?: any;
  image?: string;
  email?: string;
  role?: string;
  isVerified?: boolean;
  profile?: any;
  addresses?: any[];
  message?: string;
  donation?: any;
  claimant?: any;
}

export interface GlobalSearchResponse {
  query: string;
  totalResults: number;
  results: GlobalSearchResult[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface GlobalSearchParams {
  query: string;
  types?: string[];
  page?: number;
  limit?: number;
  latitude?: number;
  longitude?: number;
  radius?: number;
}

export const globalSearchService = {
  async search(params: GlobalSearchParams): Promise<GlobalSearchResponse> {
    const searchParams = new URLSearchParams();
    
    searchParams.append('query', params.query);
    
    if (params.types && params.types.length > 0) {
      params.types.forEach(type => searchParams.append('types', type));
    }
    
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.limit) searchParams.append('limit', params.limit.toString());
    if (params.latitude) searchParams.append('latitude', params.latitude.toString());
    if (params.longitude) searchParams.append('longitude', params.longitude.toString());
    if (params.radius) searchParams.append('radius', params.radius.toString());

    const response = await axiosInstance.get(`/search/global?${searchParams.toString()}`);
    return response.data;
  },

  async getSuggestions(query: string, type: 'donations' | 'users' = 'donations') {
    const response = await axiosInstance.get(`/search/suggestions?query=${encodeURIComponent(query)}&type=${type}`);
    return response.data;
  },

  async getPopularSearches() {
    const response = await axiosInstance.get('/search/popular');
    return response.data;
  }
};
