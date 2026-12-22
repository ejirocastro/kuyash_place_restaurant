import "server-only";
import type { IndexDescription } from "mongodb";
import { MongoRepository } from "@/server/infrastructure/database/mongo-repository";
import type { Reservation, ReservationScope, ReservationStatus } from "./reservation.entity";
import type { ReservationRepository } from "./reservation.repository";

type ReservationDocument = Omit<Reservation, "id"> & { _id: string };

const toDocument = ({ id, ...rest }: Reservation): ReservationDocument => ({ _id: id, ...rest });
const toReservation = ({ _id, ...rest }: ReservationDocument): Reservation => ({ id: _id, ...rest });

export class MongoReservationRepository extends MongoRepository<ReservationDocument> implements ReservationRepository {
  protected readonly collectionName = "reservations";
  protected readonly indexes: IndexDescription[] = [{ key: { date: 1, minuteOfDay: 1 }, name: "date_time" }];

  async create(reservation: Reservation): Promise<Reservation> {
    await (await this.collection()).insertOne(toDocument(reservation));
    return reservation;
  }

  async findById(id: string): Promise<Reservation | null> {
    const document = await (await this.collection()).findOne({ _id: id });
    return document && toReservation(document);
  }

  async list(scope: ReservationScope, today: string, limit: number): Promise<Reservation[]> {
    const upcoming = scope === "upcoming";
    const documents = await (await this.collection())
      .find(upcoming ? { date: { $gte: today } } : { date: { $lt: today } })
      .sort(upcoming ? { date: 1, minuteOfDay: 1 } : { date: -1, minuteOfDay: -1 })
      .limit(limit)
      .toArray();
    return documents.map(toReservation);
  }

  async updateStatus(id: string, status: ReservationStatus, at: Date): Promise<Reservation | null> {
    const document = await (await this.collection()).findOneAndUpdate(
      { _id: id },
      { $set: { status, updatedAt: at } },
      { returnDocument: "after" }
    );
    return document && toReservation(document);
  }
}
