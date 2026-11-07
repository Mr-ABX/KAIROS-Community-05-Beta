
import { GeneratedAsset, Campaign } from '../types';

const DB_NAME = 'CreativeCockpitDB';
const DB_VERSION = 2; // Upgraded
const STORE_ASSETS = 'history';
const STORE_CAMPAIGNS = 'campaigns';

export class StorageService {
    private static db: IDBDatabase | null = null;

    static async init(): Promise<void> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBOpenDBRequest).result;
                
                // Assets Store
                if (!db.objectStoreNames.contains(STORE_ASSETS)) {
                    const store = db.createObjectStore(STORE_ASSETS, { keyPath: 'id' });
                    store.createIndex('timestamp', 'timestamp', { unique: false });
                    store.createIndex('isStarred', 'isStarred', { unique: false });
                    store.createIndex('campaignId', 'campaignId', { unique: false });
                } else {
                    // Upgrade logic for existing store if needed (auto-handled by loose schema usually)
                    const store = (event.target as IDBOpenDBRequest).transaction?.objectStore(STORE_ASSETS);
                    if (store && !store.indexNames.contains('campaignId')) {
                        store.createIndex('campaignId', 'campaignId', { unique: false });
                    }
                }

                // Campaigns Store
                if (!db.objectStoreNames.contains(STORE_CAMPAIGNS)) {
                    const campaignStore = db.createObjectStore(STORE_CAMPAIGNS, { keyPath: 'id' });
                    campaignStore.createIndex('brandId', 'brandId', { unique: false });
                }
            };

            request.onsuccess = (event) => {
                this.db = (event.target as IDBOpenDBRequest).result;
                this.cleanupExpiredDrafts();
                resolve();
            };

            request.onerror = (event) => {
                console.error('IndexedDB error:', event);
                reject();
            };
        });
    }

    // --- ASSETS ---

    static async saveAsset(asset: GeneratedAsset): Promise<void> {
        if (!this.db) await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction([STORE_ASSETS], 'readwrite');
            const store = transaction.objectStore(STORE_ASSETS);
            // Ensure defaults
            const safeAsset = { ...asset, type: asset.type || 'image' };
            store.put(safeAsset);
            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject();
        });
    }

    static async getAllAssets(): Promise<GeneratedAsset[]> {
        if (!this.db) await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction([STORE_ASSETS], 'readonly');
            const store = transaction.objectStore(STORE_ASSETS);
            const request = store.getAll();
            request.onsuccess = () => {
                const results = (request.result as GeneratedAsset[]).sort((a, b) => b.timestamp - a.timestamp);
                resolve(results.map(a => ({ ...a, type: a.type || 'image' })));
            };
            request.onerror = () => reject();
        });
    }

    static async deleteAsset(id: string): Promise<void> {
        if (!this.db) await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction([STORE_ASSETS], 'readwrite');
            const store = transaction.objectStore(STORE_ASSETS);
            store.delete(id);
            transaction.oncomplete = () => resolve();
        });
    }

    // --- CAMPAIGNS ---

    static async saveCampaign(campaign: Campaign): Promise<void> {
        if (!this.db) await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction([STORE_CAMPAIGNS], 'readwrite');
            const store = transaction.objectStore(STORE_CAMPAIGNS);
            store.put(campaign);
            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject();
        });
    }

    static async getCampaigns(brandId?: string): Promise<Campaign[]> {
        if (!this.db) await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction([STORE_CAMPAIGNS], 'readonly');
            const store = transaction.objectStore(STORE_CAMPAIGNS);
            const request = store.getAll();
            request.onsuccess = () => {
                let results = request.result as Campaign[];
                if (brandId) {
                    results = results.filter(c => c.brandId === brandId);
                }
                resolve(results.sort((a, b) => b.createdAt - a.createdAt));
            };
            request.onerror = () => reject();
        });
    }

    static async deleteCampaign(id: string): Promise<void> {
        if (!this.db) await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction([STORE_CAMPAIGNS], 'readwrite');
            const store = transaction.objectStore(STORE_CAMPAIGNS);
            store.delete(id);
            transaction.oncomplete = () => resolve();
        });
    }

    private static async cleanupExpiredDrafts() {
        if (!this.db) return;
        const assets = await this.getAllAssets();
        const now = Date.now();
        const toDelete = assets.filter(a => !a.isStarred && a.expiresAt && now > a.expiresAt);
        
        if (toDelete.length > 0) {
            console.log(`Cleaning up ${toDelete.length} expired draft assets...`);
            const transaction = this.db.transaction([STORE_ASSETS], 'readwrite');
            const store = transaction.objectStore(STORE_ASSETS);
            toDelete.forEach(a => store.delete(a.id));
        }
    }
}
