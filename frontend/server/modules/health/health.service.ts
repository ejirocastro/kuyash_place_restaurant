import "server-only";
import type { DatabaseProvider } from "@/server/infrastructure/database/mongo-repository";

export interface HealthReport {
  status: "ok" | "degraded";
  database: "up" | "down";
}

/** For the hosting platform's uptime checks */
export class HealthService {
  constructor(private readonly db: DatabaseProvider) {}

  async check(): Promise<HealthReport> {
    try {
      await (await this.db()).command({ ping: 1 }, { timeoutMS: 3_000 });
      return { status: "ok", database: "up" };
    } catch {
      return { status: "degraded", database: "down" };
    }
  }
}
