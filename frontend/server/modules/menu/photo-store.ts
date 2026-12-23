/** Where dish photos are kept. Ids are opaque strings. */
export interface PhotoStore {
  save(photo: StoredPhoto): Promise<string>;
  find(id: string): Promise<StoredPhoto | null>;
  /** Does nothing if it's already gone */
  delete(id: string): Promise<void>;
}

export interface StoredPhoto {
  bytes: Buffer;
  contentType: string;
}

/** Turns an upload into a photo fit for the menu: right way up, resized, location data removed */
export interface ImageProcessor {
  dishPhoto(upload: Buffer): Promise<StoredPhoto>;
}
