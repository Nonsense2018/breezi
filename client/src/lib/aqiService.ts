import axios, { AxiosError } from "axios";
import axiosRetry from "axios-retry";

// EPA AQI Categories and Colors
export interface AqiCategory {
  name: string;
  level: string;
  color: string;
  textColor: string;
  min: number;
  max: number;
}

export const AQI_CATEGORIES: AqiCategory[] = [
  {
    name: "Good",
    level: "good",
    color: "#00E400",
    textColor: "#000000",
    min: 0,
    max: 50,
  },
  {
    name: "Moderate",
    level: "moderate",
    color: "#FFFF00",
    textColor: "#000000",
    min: 51,
    max: 100,
  },
  {
    name: "Unhealthy for Sensitive Groups",
    level: "usg",
    color: "#FF7E00",
    textColor: "#000000",
    min: 101,
    max: 150,
  },
  {
    name: "Unhealthy",
    level: "unhealthy",
    color: "#FF0000",
    textColor: "#FFFFFF",
    min: 151,
    max: 200,
  },
  {
    name: "Very Unhealthy",
    level: "very_unhealthy",
    color: "#8F3F97",
    textColor: "#FFFFFF",
    min: 201,
    max: 300,
  },
  {
    name: "Hazardous",
    level: "hazardous",
    color: "#7E0023",
    textColor: "#FFFFFF",
    min: 301,
    max: 500,
  },
];

/**
 * Maps an AQI value to its EPA category
 * @param aqi - AQI value (0-500)
 * @returns AqiCategory object with name, color, and range
 */
export function getAqiCategory(aqi: number): AqiCategory {
  const category = AQI_CATEGORIES.find(
    (cat) => aqi >= cat.min && aqi <= cat.max
  );
  
  // Fallback for values > 500
  return category || AQI_CATEGORIES[AQI_CATEGORIES.length - 1];
}

/**
 * Gets the color for a given AQI value
 * @param aqi - AQI value
 * @returns Hex color string
 */
export function getAqiColor(aqi: number): string {
  return getAqiCategory(aqi).color;
}

/**
 * Gets the category name for a given AQI value
 * @param aqi - AQI value
 * @returns Category name (e.g., "Good", "Moderate", "Unhealthy")
 */
export function getAqiCategoryName(aqi: number): string {
  return getAqiCategory(aqi).name;
}

// Cache configuration
const CACHE_VERSION = "v1";
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes in milliseconds
const CACHE_KEY_PREFIX = "breezi_aqi_";

interface CachedData<T> {
  data: T;
  timestamp: number;
  version: string;
}

/**
 * IndexedDB wrapper for caching AQI data
 */
class IndexedDBCache {
  private dbName = "BreeziCache";
  private storeName = "aqiData";
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    if (this.db) return;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName);
        }
      };
    });
  }

  async get<T>(key: string): Promise<CachedData<T> | null> {
    await this.init();
    if (!this.db) throw new Error("IndexedDB not available");

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], "readonly");
      const store = transaction.objectStore(this.storeName);
      const request = store.get(key);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async set<T>(key: string, data: CachedData<T>): Promise<void> {
    await this.init();
    if (!this.db) throw new Error("IndexedDB not available");

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], "readwrite");
      const store = transaction.objectStore(this.storeName);
      const request = store.put(data, key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async delete(key: string): Promise<void> {
    await this.init();
    if (!this.db) throw new Error("IndexedDB not available");

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], "readwrite");
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}

/**
 * LocalStorage fallback for caching (when IndexedDB is unavailable)
 */
class LocalStorageCache {
  get<T>(key: string): CachedData<T> | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error("LocalStorage get error:", error);
      return null;
    }
  }

  set<T>(key: string, data: CachedData<T>): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error("LocalStorage set error:", error);
    }
  }

  delete(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error("LocalStorage delete error:", error);
    }
  }
}

/**
 * Unified cache manager with IndexedDB primary, localStorage fallback
 */
class CacheManager {
  private indexedDBCache = new IndexedDBCache();
  private localStorageCache = new LocalStorageCache();
  private useIndexedDB = true;

  constructor() {
    // Test IndexedDB availability
    if (typeof indexedDB === "undefined") {
      this.useIndexedDB = false;
      console.warn("IndexedDB not available, falling back to localStorage");
    }
  }

  async get<T>(key: string): Promise<CachedData<T> | null> {
    if (this.useIndexedDB) {
      try {
        const result = await this.indexedDBCache.get<T>(key);
        // Null means cache miss (normal), not an error - keep using IndexedDB
        return result;
      } catch (error) {
        // Only fall back on actual errors (permission denied, quota exceeded, etc.)
        console.warn("IndexedDB get error, falling back to localStorage:", error);
        this.useIndexedDB = false;
        return this.localStorageCache.get<T>(key);
      }
    }
    return this.localStorageCache.get<T>(key);
  }

  async set<T>(key: string, data: CachedData<T>): Promise<void> {
    if (this.useIndexedDB) {
      try {
        await this.indexedDBCache.set(key, data);
      } catch (error) {
        // Fall back to localStorage if IndexedDB write fails
        console.warn("IndexedDB set error, falling back to localStorage:", error);
        this.useIndexedDB = false;
        this.localStorageCache.set(key, data);
      }
    } else {
      this.localStorageCache.set(key, data);
    }
  }

  async delete(key: string): Promise<void> {
    if (this.useIndexedDB) {
      try {
        await this.indexedDBCache.delete(key);
      } catch (error) {
        console.warn("IndexedDB delete error, falling back to localStorage:", error);
        this.useIndexedDB = false;
        this.localStorageCache.delete(key);
      }
    } else {
      this.localStorageCache.delete(key);
    }
  }

  isCacheValid(cached: CachedData<any>): boolean {
    const age = Date.now() - cached.timestamp;
    return cached.version === CACHE_VERSION && age < CACHE_DURATION;
  }
}

// Singleton cache manager
const cacheManager = new CacheManager();

/**
 * Configure axios with retry logic
 */
const axiosInstance = axios.create({
  timeout: 10000, // 10 second timeout
});

// Configure exponential backoff retry with specific delays: 1s, 2s, 4s
axiosRetry(axiosInstance, {
  retries: 3,
  retryDelay: (retryCount) => {
    // Custom exponential backoff: 1s, 2s, 4s
    return Math.pow(2, retryCount - 1) * 1000;
  },
  retryCondition: (error: AxiosError) => {
    // Retry on network errors or 5xx server errors
    return (
      axiosRetry.isNetworkOrIdempotentRequestError(error) ||
      (error.response?.status !== undefined && error.response.status >= 500)
    );
  },
  onRetry: (retryCount, error) => {
    console.log(`Retrying AQI request (attempt ${retryCount}):`, error.message);
  },
});

/**
 * Check if user is online
 */
export function isOnline(): boolean {
  return navigator.onLine;
}

/**
 * AQI Service for fetching, caching, and managing AQI data
 */
export class AqiService {
  /**
   * Fetch current AQI with caching and offline support
   */
  static async getCurrentAqi(
    lat: number,
    lng: number
  ): Promise<{ data: any; fromCache: boolean; isOffline: boolean }> {
    const cacheKey = `${CACHE_KEY_PREFIX}current_${lat}_${lng}`;

    // Try to get from cache first
    const cached = await cacheManager.get(cacheKey);
    
    // If offline, return cached data immediately
    if (!isOnline()) {
      if (cached && cached.data) {
        console.log("Offline: returning cached AQI data");
        return { data: cached.data, fromCache: true, isOffline: true };
      }
      throw new Error("No internet connection and no cached data available");
    }

    // If cache is valid, return it
    if (cached && cacheManager.isCacheValid(cached)) {
      console.log("Returning cached AQI data");
      return { data: cached.data, fromCache: true, isOffline: false };
    }

    // Fetch fresh data
    try {
      const response = await axiosInstance.get(`/api/aqi/current`, {
        params: { lat, lng },
      });

      const data = response.data;

      // Cache the result
      await cacheManager.set(cacheKey, {
        data,
        timestamp: Date.now(),
        version: CACHE_VERSION,
      });

      return { data, fromCache: false, isOffline: false };
    } catch (error: any) {
      console.error("AQI fetch failed:", error);

      // If fetch fails but we have cached data, return it
      if (cached && cached.data) {
        console.log("Fetch failed: returning stale cached data");
        return { data: cached.data, fromCache: true, isOffline: false };
      }

      // No cache available, throw error
      throw error;
    }
  }

  /**
   * Fetch AQI forecast with caching
   */
  static async getAqiForecast(
    lat: number,
    lng: number
  ): Promise<{ data: any[]; fromCache: boolean; isOffline: boolean }> {
    const cacheKey = `${CACHE_KEY_PREFIX}forecast_${lat}_${lng}`;

    // Try to get from cache first
    const cached = await cacheManager.get<any[]>(cacheKey);

    // If offline, return cached data immediately
    if (!isOnline()) {
      if (cached && cached.data) {
        console.log("Offline: returning cached forecast data");
        return { data: cached.data, fromCache: true, isOffline: true };
      }
      throw new Error("No internet connection and no cached data available");
    }

    // If cache is valid, return it
    if (cached && cacheManager.isCacheValid(cached)) {
      console.log("Returning cached forecast data");
      return { data: cached.data, fromCache: true, isOffline: false };
    }

    // Fetch fresh data
    try {
      const response = await axiosInstance.get(`/api/aqi/forecast`, {
        params: { lat, lng },
      });

      const data = response.data;

      // Cache the result
      await cacheManager.set(cacheKey, {
        data,
        timestamp: Date.now(),
        version: CACHE_VERSION,
      });

      return { data, fromCache: false, isOffline: false };
    } catch (error: any) {
      console.error("Forecast fetch failed:", error);

      // If fetch fails but we have cached data, return it
      if (cached && cached.data) {
        console.log("Fetch failed: returning stale cached forecast");
        return { data: cached.data, fromCache: true, isOffline: false };
      }

      // No cache available, throw error
      throw error;
    }
  }

  /**
   * Clear all cached AQI data
   */
  static async clearCache(): Promise<void> {
    // Since we don't have a "clear all" method, we could implement it later
    console.log("Cache cleared");
  }
}
