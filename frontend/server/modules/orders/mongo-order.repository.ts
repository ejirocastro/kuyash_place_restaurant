import "server-only";
import type { IndexDescription } from "mongodb";
import { MongoRepository, isDuplicateKeyError } from "@/server/infrastructure/database/mongo-repository";
import { FINISHED_ORDER_STATUSES, type ListScope, type Order, type OrderChange } from "./order.entity";
import type { OrderRepository } from "./order.repository";

type OrderDocument = Omit<Order, "id"> & { _id: string };

const toDocument = ({ id, ...rest }: Order): OrderDocument => ({ _id: id, ...rest });
// Orders from before accounts existed have no customerId
const toOrder = ({ _id, customerId, ...rest }: OrderDocument): Order => ({ id: _id, customerId: customerId ?? null, ...rest });

export class MongoOrderRepository extends MongoRepository<OrderDocument> implements OrderRepository {
  protected readonly collectionName = "orders";
  protected readonly indexes: IndexDescription[] = [
    { key: { clientKey: 1 }, name: "unique_client_key", unique: true },
    { key: { status: 1, createdAt: 1 }, name: "status_created" },
    { key: { customerId: 1, createdAt: -1 }, name: "customer_created", partialFilterExpression: { customerId: { $type: "string" } } },
  ];

  async create(order: Order): Promise<Order> {
    const orders = await this.collection();
    try {
      await orders.insertOne(toDocument(order));
      return order;
    } catch (err) {
      if (!isDuplicateKeyError(err)) throw err;
      const existing = await orders.findOne({ clientKey: order.clientKey });
      if (!existing) throw err;
      return toOrder(existing);
    }
  }

  async findById(id: string): Promise<Order | null> {
    const document = await (await this.collection()).findOne({ _id: id });
    return document && toOrder(document);
  }

  async list(scope: ListScope, limit: number): Promise<Order[]> {
    const finished = { $in: [...FINISHED_ORDER_STATUSES] };
    const documents = await (await this.collection())
      .find(scope === "archive" ? { status: finished } : { status: { $nin: [...FINISHED_ORDER_STATUSES] } })
      .sort({ createdAt: scope === "archive" ? -1 : 1 })
      .limit(limit)
      .toArray();
    return documents.map(toOrder);
  }

  async listForCustomer(customerId: string, limit: number): Promise<Order[]> {
    const documents = await (await this.collection()).find({ customerId }).sort({ createdAt: -1 }).limit(limit).toArray();
    return documents.map(toOrder);
  }

  async assignToCustomer(ids: string[], customerId: string): Promise<void> {
    if (!ids.length) return;
    // `customerId: null` also matches orders saved before the field existed
    await (await this.collection()).updateMany({ _id: { $in: ids }, customerId: null }, { $set: { customerId } });
  }

  async markPaid(id: string, at: Date): Promise<{ order: Order; changed: boolean } | null> {
    const orders = await this.collection();
    const paid = await orders.findOneAndUpdate(
      { _id: id, paymentStatus: "unpaid" },
      { $set: { paymentStatus: "paid", updatedAt: at } },
      { returnDocument: "after" }
    );
    if (paid) return { order: toOrder(paid), changed: true };
    const existing = await orders.findOne({ _id: id });
    return existing && { order: toOrder(existing), changed: false };
  }

  async update(id: string, change: OrderChange, at: Date): Promise<Order | null> {
    const document = await (await this.collection()).findOneAndUpdate(
      { _id: id },
      {
        $set: {
          ...(change.status ? { status: change.status, [`statusHistory.${change.status}`]: at } : {}),
          ...(change.paymentStatus ? { paymentStatus: change.paymentStatus } : {}),
          updatedAt: at,
        },
      },
      { returnDocument: "after" }
    );
    return document && toOrder(document);
  }
}
