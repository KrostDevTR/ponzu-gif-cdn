import axios, { AxiosInstance } from 'axios';

// Tip tanımları
export interface GifCdnConfig {
  baseUrl?: string;
  apiKey?: string;
}

export interface RandomOptions {
  category?: string;
  subCategory?: string;
  limit?: number;
  type?: string;
}

export interface FileResponse {
  id: number;
  filename: string;
  url: string;
  mime_type: string;
  width?: number;
  height?: number;
  created_at: string;
}

export interface RandomResponse {
  success: boolean;
  count: number;
  files: FileResponse[];
  message?: string;
}

export interface UploadOptions {
  file?: File | Buffer;
  url?: string;
  category?: string;
  subCategory?: string;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  file: {
    id: number;
    filename: string;
    url: string;
    category: string;
    sub_category: string;
    mime_type: string;
    size: number;
    width?: number;
    height?: number;
  };
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  is_nsfw: boolean;
  sub_categories: SubCategory[];
}

export interface SubCategory {
  id: number;
  category_id: number;
  name: string;
  slug: string;
  description: string;
}

export interface CategoriesResponse {
  success: boolean;
  categories: Category[];
}

/**
 * GIF CDN API Client
 */
export class GifCdnApi {
  private client: AxiosInstance;
  private apiKey?: string;

  constructor(config: GifCdnConfig = {}) {
    this.apiKey = config.apiKey;
    this.client = axios.create({
      baseURL: config.baseUrl || 'https://cdnekle.animesaga.com.tr/api',
      headers: {
        'Content-Type': 'application/json',
        ...(this.apiKey && { 'x-api-key': this.apiKey })
      }
    });
  }

  /**
   * Random GIF/medya çek
   * @param options - Filtreleme seçenekleri
   * @returns Promise<RandomResponse>
   *
   * @example
   * ```typescript
   * const api = new GifCdnApi();
   * const result = await api.getRandom({
   *   category: 'sfw',
   *   subCategory: 'hug',
   *   limit: 5
   * });
   * console.log(result.files);
   * ```
   */
  async getRandom(options: RandomOptions = {}): Promise<RandomResponse> {
    const params: any = {};
    if (options.category) params.category = options.category;
    if (options.subCategory) params.sub_category = options.subCategory;
    if (options.limit) params.limit = options.limit;
    if (options.type) params.type = options.type;

    const response = await this.client.get('/random', { params });
    return response.data;
  }

  /**
   * Tek bir random GIF al (kısayol)
   * @param options - Filtreleme seçenekleri
   * @returns Promise<FileResponse | null>
   */
  async getRandomOne(options: Omit<RandomOptions, 'limit'> = {}): Promise<FileResponse | null> {
    const result = await this.getRandom({ ...options, limit: 1 });
    return result.files[0] || null;
  }

  /**
   * Dosya yükle
   * @param options - Yükleme seçenekleri
   * @returns Promise<UploadResponse>
   *
   * @example
   * ```typescript
   * const api = new GifCdnApi({ apiKey: 'your-api-key' });
   * const result = await api.upload({
   *   url: 'https://example.com/image.gif',
   *   category: 'sfw',
   *   subCategory: 'hug'
   * });
   * console.log(result.file.url);
   * ```
   */
  async upload(options: UploadOptions): Promise<UploadResponse> {
    if (!this.apiKey) {
      throw new Error('API key gerekli! Constructor\'a apiKey parametresi ekleyin.');
    }

    const formData = new FormData();

    if (options.file) {
      formData.append('file', options.file as any);
    }
    if (options.url) {
      formData.append('url', options.url);
    }
    if (options.category) {
      formData.append('category', options.category);
    }
    if (options.subCategory) {
      formData.append('sub_category', options.subCategory);
    }

    const response = await this.client.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'x-api-key': this.apiKey
      }
    });

    return response.data;
  }

  /**
   * Tüm kategorileri getir
   * @returns Promise<CategoriesResponse>
   */
  async getCategories(): Promise<CategoriesResponse> {
    const response = await this.client.get('/categories');
    return response.data;
  }
}

/**
 * Hızlı kullanım için helper fonksiyonlar
 */

let defaultClient: GifCdnApi | null = null;

/**
 * Varsayılan client'ı ayarla
 */
export function setDefaultConfig(config: GifCdnConfig) {
  defaultClient = new GifCdnApi(config);
}

/**
 * Random GIF çek (varsayılan client)
 */
export async function getRandomGif(options: RandomOptions = {}): Promise<RandomResponse> {
  if (!defaultClient) {
    defaultClient = new GifCdnApi();
  }
  return defaultClient.getRandom(options);
}

/**
 * Tek bir random GIF (varsayılan client)
 */
export async function getRandomGifOne(options: Omit<RandomOptions, 'limit'> = {}): Promise<FileResponse | null> {
  if (!defaultClient) {
    defaultClient = new GifCdnApi();
  }
  return defaultClient.getRandomOne(options);
}

/**
 * Kategorileri getir (varsayılan client)
 */
export async function getCategories(): Promise<CategoriesResponse> {
  if (!defaultClient) {
    defaultClient = new GifCdnApi();
  }
  return defaultClient.getCategories();
}

// Default export
export default GifCdnApi;
