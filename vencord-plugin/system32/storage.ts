export function readPreferences<T extends object>(key: string, defaults: T): T {
    const fresh: any = JSON.parse(JSON.stringify(defaults));
    try {
        const raw = JSON.parse(localStorage.getItem(key) || "{}");
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) return fresh;
        // Retain unknown fields for forward compatibility while checking known types.
        const result: any = { ...raw };
        for (const [name, fallback] of Object.entries(fresh)) {
            const value = raw[name];
            result[name] = Array.isArray(fallback) ? (Array.isArray(value) ? value : fallback) :
                typeof value === typeof fallback && (typeof value !== "number" || Number.isFinite(value)) ? value : fallback;
        }
        return result as T;
    } catch { return fresh; }
}

export async function validateMedia(file: File, kind: "image" | "audio") {
    const max = kind === "image" ? 20 * 1024 * 1024 : 150 * 1024 * 1024;
    if (!file.size || file.size > max) throw new Error(kind === "image" ? "Images must be between 1 byte and 20 MB." : "Audio must be between 1 byte and 150 MB.");
    if (kind === "image") {
        if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) throw new Error("Choose a PNG, JPEG, WebP or GIF image.");
        try {
            const bitmap = await createImageBitmap(file);
            bitmap.close();
        } catch { throw new Error("This image could not be decoded."); }
    } else {
        if (!file.type.startsWith("audio/") || !document.createElement("audio").canPlayType(file.type))
            throw new Error("This audio format is unsupported.");
    }
}

/** Make a small gallery preview while retaining the original in media storage. */
export async function imageThumbnail(file: Blob): Promise<Blob | undefined> {
    const bitmap = await createImageBitmap(file);
    try {
        const scale = Math.min(1, 320 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        return await new Promise<Blob | undefined>(resolve => canvas.toBlob(blob => resolve(blob || undefined), "image/webp", .78));
    } finally { bitmap.close(); }
}

export async function media<T>(id: string, value?: Blob | null): Promise<T | undefined> {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open("reze-local-media", 1);
        request.onupgradeneeded = () => request.result.createObjectStore("media");
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error("Media storage is blocked."));
    });
    return new Promise((resolve, reject) => {
        const tx = db.transaction("media", value === undefined ? "readonly" : "readwrite");
        const store = tx.objectStore("media");
        const req = value === undefined ? store.get(id) : value === null ? store.delete(id) : store.put(value, id);
        let result: T | undefined;
        req.onsuccess = () => { result = req.result as T; };
        tx.oncomplete = () => { db.close(); resolve(result); };
        tx.onerror = tx.onabort = () => { db.close(); reject(tx.error || new Error("Media storage failed.")); };
    });
}
