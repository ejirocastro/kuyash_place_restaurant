import "server-only";
import { GridFSBucket, ObjectId } from "mongodb";
import type { DatabaseProvider } from "@/server/infrastructure/database/mongo-repository";
import type { PhotoStore, StoredPhoto } from "@/server/modules/menu/photo-store";

/** Dish photos in MongoDB GridFS (bucket "dish_photos"). Photos are small after resizing (~100 KB). */
export class GridFsPhotoStore implements PhotoStore {
  constructor(private readonly db: DatabaseProvider, private readonly bucketName = "dish_photos") {}

  private async bucket(): Promise<GridFSBucket> {
    return new GridFSBucket(await this.db(), { bucketName: this.bucketName });
  }

  async save({ bytes, contentType }: StoredPhoto): Promise<string> {
    const bucket = await this.bucket();
    const id = new ObjectId();
    await new Promise<void>((resolve, reject) => {
      const upload = bucket.openUploadStreamWithId(id, `${id.toHexString()}`, { metadata: { contentType } });
      upload.once("finish", () => resolve()).once("error", reject);
      upload.end(bytes);
    });
    return id.toHexString();
  }

  async find(id: string): Promise<StoredPhoto | null> {
    if (!ObjectId.isValid(id) || id.length !== 24) return null;
    const bucket = await this.bucket();
    const [file] = await bucket.find({ _id: new ObjectId(id) }).limit(1).toArray();
    if (!file) return null;
    const chunks: Buffer[] = [];
    for await (const chunk of bucket.openDownloadStream(file._id)) chunks.push(chunk as Buffer);
    return { bytes: Buffer.concat(chunks), contentType: String(file.metadata?.contentType ?? "image/webp") };
  }

  async delete(id: string): Promise<void> {
    if (!ObjectId.isValid(id) || id.length !== 24) return;
    try {
      await (await this.bucket()).delete(new ObjectId(id));
    } catch (err) {
      // Already gone
      if (!(err instanceof Error && /not found/i.test(err.message))) throw err;
    }
  }
}
