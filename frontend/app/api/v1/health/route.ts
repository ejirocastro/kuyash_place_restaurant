import { healthController } from "@/server/modules/health/health.controller";

export const GET = healthController.check;
