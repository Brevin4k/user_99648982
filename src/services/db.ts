import { MilkProduct, MilkBrandInfo, SiteSettings, DeletedItemRecord, DatabaseBackupInfo } from '../types';
import { MILK_PRODUCTS, MILK_BRANDS } from '../data/products';

const DB_NAME = 'PuroCampoMilkDB';
const DB_VERSION = 1;

const STORE_PRODUCTS = 'products';
const STORE_BRANDS = 'brands';
const STORE_SETTINGS = 'settings';
const STORE_TRASH = 'trash_bin';
const STORE_BACKUPS = 'backups';

const LS_PRODUCTS_KEY = 'puro_campo_products_v2';
const LS_BRANDS_KEY = 'puro_campo_brands_v2';
const LS_SETTINGS_KEY = 'puro_campo_settings_v2';
const LS_TRASH_KEY = 'puro_campo_trash_v2';

let dbInstance: IDBDatabase | null = null;

/**
 * Initializes and upgrades the IndexedDB database
 */
export async function openAppDB(): Promise<IDBDatabase> {
  if (dbInstance) return dbInstance;

  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      console.warn('IndexedDB not supported in this browser environment. Using localStorage fallback.');
      return resolve(null as any);
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      if (!db.objectStoreNames.contains(STORE_PRODUCTS)) {
        db.createObjectStore(STORE_PRODUCTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_BRANDS)) {
        db.createObjectStore(STORE_BRANDS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_TRASH)) {
        db.createObjectStore(STORE_TRASH, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_BACKUPS)) {
        db.createObjectStore(STORE_BACKUPS, { keyPath: 'id' });
      }
    };

    request.onsuccess = (event) => {
      dbInstance = (event.target as IDBOpenDBRequest).result;
      resolve(dbInstance);
    };

    request.onerror = (event) => {
      console.error('IndexedDB open error:', event);
      // Fallback resolve gracefully
      resolve(null as any);
    };
  });
}

/**
 * Helper to execute an IndexedDB transaction safely
 */
async function runTransaction<T>(
  storeName: string,
  mode: IDBTransactionMode,
  callback: (store: IDBObjectStore) => Promise<T> | T
): Promise<T | null> {
  try {
    const db = await openAppDB();
    if (!db) return null;

    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);

      let result: any = null;

      tx.oncomplete = () => resolve(result);
      tx.onerror = (e) => {
        console.error(`Transaction error on ${storeName}:`, e);
        reject(e);
      };

      Promise.resolve(callback(store))
        .then((res) => {
          result = res;
        })
        .catch(reject);
    });
  } catch (err) {
    console.error(`Error in runTransaction (${storeName}):`, err);
    return null;
  }
}

// ==================== PRODUCTS REPOSITORY ====================

export async function dbGetProducts(): Promise<MilkProduct[]> {
  try {
    const items = await runTransaction<MilkProduct[]>(STORE_PRODUCTS, 'readonly', (store) => {
      return new Promise((res, rej) => {
        const req = store.getAll();
        req.onsuccess = () => res(req.result || []);
        req.onerror = () => rej(req.error);
      });
    });

    if (items && items.length > 0) {
      return items;
    }

    // Check localStorage fallback
    const saved = localStorage.getItem(LS_PRODUCTS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.error('Error fetching products from DB:', e);
  }
  return MILK_PRODUCTS;
}

export async function dbSaveProduct(product: MilkProduct): Promise<void> {
  try {
    await runTransaction(STORE_PRODUCTS, 'readwrite', (store) => {
      store.put(product);
    });
  } catch (e) {
    console.error('Error saving product to IndexedDB:', e);
  }
}

export async function dbBulkSaveProducts(products: MilkProduct[]): Promise<void> {
  try {
    await runTransaction(STORE_PRODUCTS, 'readwrite', (store) => {
      store.clear();
      for (const p of products) {
        store.put(p);
      }
    });
  } catch (e) {
    console.error('Error bulk saving products to IndexedDB:', e);
  }
}

export async function dbDeleteProduct(product: MilkProduct, reason = 'Excluído pelo administrador'): Promise<DeletedItemRecord> {
  const trashRecord: DeletedItemRecord = {
    id: `trash-prod-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    originalId: product.id,
    type: 'product',
    name: product.shortName || product.name,
    subtitle: `Marca: ${product.brand} | R$ ${product.price.toFixed(2)}`,
    deletedAt: new Date().toISOString(),
    data: product,
    imageUrl: product.imageUrl,
  };

  try {
    // 1. Remove from products store
    await runTransaction(STORE_PRODUCTS, 'readwrite', (store) => {
      store.delete(product.id);
    });

    // 2. Add to trash store
    await dbSaveTrashRecord(trashRecord);
  } catch (e) {
    console.error('Error deleting product from DB:', e);
  }

  return trashRecord;
}

// ==================== BRANDS REPOSITORY ====================

export async function dbGetBrands(): Promise<MilkBrandInfo[]> {
  try {
    const items = await runTransaction<MilkBrandInfo[]>(STORE_BRANDS, 'readonly', (store) => {
      return new Promise((res, rej) => {
        const req = store.getAll();
        req.onsuccess = () => res(req.result || []);
        req.onerror = () => rej(req.error);
      });
    });

    if (items && items.length > 0) {
      return items;
    }

    const saved = localStorage.getItem(LS_BRANDS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.error('Error fetching brands from DB:', e);
  }
  return MILK_BRANDS;
}

export async function dbSaveBrand(brand: MilkBrandInfo): Promise<void> {
  try {
    await runTransaction(STORE_BRANDS, 'readwrite', (store) => {
      store.put(brand);
    });
  } catch (e) {
    console.error('Error saving brand to DB:', e);
  }
}

export async function dbBulkSaveBrands(brands: MilkBrandInfo[]): Promise<void> {
  try {
    await runTransaction(STORE_BRANDS, 'readwrite', (store) => {
      store.clear();
      for (const b of brands) {
        store.put(b);
      }
    });
  } catch (e) {
    console.error('Error bulk saving brands to DB:', e);
  }
}

export async function dbDeleteBrand(brand: MilkBrandInfo, associatedProducts: MilkProduct[] = []): Promise<DeletedItemRecord> {
  const trashRecord: DeletedItemRecord = {
    id: `trash-brand-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    originalId: brand.id,
    type: 'brand',
    name: brand.name,
    subtitle: `Origem: ${brand.origin} (${associatedProducts.length} leites vinculados)`,
    deletedAt: new Date().toISOString(),
    data: {
      brand,
      associatedProducts,
    },
  };

  try {
    await runTransaction(STORE_BRANDS, 'readwrite', (store) => {
      store.delete(brand.id);
    });
    await dbSaveTrashRecord(trashRecord);
  } catch (e) {
    console.error('Error deleting brand from DB:', e);
  }

  return trashRecord;
}

// ==================== TRASH BIN / AUDIT LOG REPOSITORY ====================

export async function dbSaveTrashRecord(record: DeletedItemRecord): Promise<void> {
  try {
    await runTransaction(STORE_TRASH, 'readwrite', (store) => {
      store.put(record);
    });

    // Also mirror to localStorage
    const saved = localStorage.getItem(LS_TRASH_KEY);
    const list: DeletedItemRecord[] = saved ? JSON.parse(saved) : [];
    const updated = [record, ...list.filter((i) => i.id !== record.id)].slice(0, 100);
    localStorage.setItem(LS_TRASH_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving trash record:', e);
  }
}

export async function dbGetTrashBin(): Promise<DeletedItemRecord[]> {
  try {
    const items = await runTransaction<DeletedItemRecord[]>(STORE_TRASH, 'readonly', (store) => {
      return new Promise((res, rej) => {
        const req = store.getAll();
        req.onsuccess = () => res(req.result || []);
        req.onerror = () => rej(req.error);
      });
    });

    if (items && items.length > 0) {
      return items.sort((a, b) => new Date(b.deletedAt).getTime() - new Date(a.deletedAt).getTime());
    }

    const saved = localStorage.getItem(LS_TRASH_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.error('Error loading trash bin:', e);
  }
  return [];
}

export async function dbPermanentDeleteTrashItem(id: string): Promise<void> {
  try {
    await runTransaction(STORE_TRASH, 'readwrite', (store) => {
      store.delete(id);
    });

    const saved = localStorage.getItem(LS_TRASH_KEY);
    if (saved) {
      const list: DeletedItemRecord[] = JSON.parse(saved);
      localStorage.setItem(LS_TRASH_KEY, JSON.stringify(list.filter((i) => i.id !== id)));
    }
  } catch (e) {
    console.error('Error permanently deleting trash item:', e);
  }
}

export async function dbEmptyTrashBin(): Promise<void> {
  try {
    await runTransaction(STORE_TRASH, 'readwrite', (store) => {
      store.clear();
    });
    localStorage.removeItem(LS_TRASH_KEY);
  } catch (e) {
    console.error('Error emptying trash bin:', e);
  }
}

// ==================== WIPE & BATCH OPERATIONS ====================

export async function dbArchiveAndWipeAll(
  products: MilkProduct[],
  brands: MilkBrandInfo[]
): Promise<DeletedItemRecord> {
  const batchId = `wipe-${Date.now()}`;
  const archiveRecord: DeletedItemRecord = {
    id: `trash-wipe-${Date.now()}`,
    originalId: batchId,
    type: 'batch_wipe',
    name: `Backup do Zeramento Geral (${products.length} produtos / ${brands.length} marcas)`,
    subtitle: `Executado em ${new Date().toLocaleString('pt-BR')}`,
    deletedAt: new Date().toISOString(),
    data: {
      products,
      brands,
    },
  };

  try {
    // Save to trash archive before clearing
    await dbSaveTrashRecord(archiveRecord);

    // Clear active stores
    await runTransaction(STORE_PRODUCTS, 'readwrite', (store) => store.clear());
    await runTransaction(STORE_BRANDS, 'readwrite', (store) => store.clear());
  } catch (e) {
    console.error('Error archiving and wiping all:', e);
  }

  return archiveRecord;
}

// ==================== DATABASE METRICS & BACKUPS ====================

export async function dbGetDatabaseStats(): Promise<{
  productsCount: number;
  brandsCount: number;
  trashCount: number;
  estimatedSizeKb: number;
  storageType: string;
}> {
  const products = await dbGetProducts();
  const brands = await dbGetBrands();
  const trash = await dbGetTrashBin();

  const rawJson = JSON.stringify({ products, brands, trash });
  const estimatedSizeKb = Math.round((new Blob([rawJson]).size / 1024) * 10) / 10;

  return {
    productsCount: products.length,
    brandsCount: brands.length,
    trashCount: trash.length,
    estimatedSizeKb,
    storageType: typeof window !== 'undefined' && window.indexedDB ? 'IndexedDB + LocalStorage' : 'LocalStorage',
  };
}

export function dbExportJSON(
  products: MilkProduct[],
  brands: MilkBrandInfo[],
  siteSettings: SiteSettings,
  trashBin: DeletedItemRecord[]
): void {
  const backup: DatabaseBackupInfo = {
    version: '2.0',
    createdAt: new Date().toISOString(),
    productsCount: products.length,
    brandsCount: brands.length,
    deletedCount: trashBin.length,
    siteSettings,
    products,
    brands,
    trashBin,
  };

  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backup, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `puro_campo_banco_dados_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
