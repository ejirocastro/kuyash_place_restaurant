import "server-only";
import { constantTimeEquals, type Signer } from "@/server/core/crypto";

export const MAX_TABLES = 200;
const SIGNATURE_LENGTH = 12;

/**
 * The codes printed on each table, e.g. "12-k3JfQz8aP1". The signature stops anyone ordering to
 * another table by editing the link.
 */
export class TableCodeService {
  constructor(private readonly signer: Signer, readonly maxTables = MAX_TABLES) {}

  codeFor(table: number): string {
    return `${table}-${this.signer.sign("table", String(table)).slice(0, SIGNATURE_LENGTH)}`;
  }

  allCodes(): string[] {
    return Array.from({ length: this.maxTables }, (_, i) => this.codeFor(i + 1));
  }

  /** The table number for a scanned code, or null if the code isn't one of ours */
  tableFor(code: string): number | null {
    const table = Number(/^(\d{1,3})-/.exec(code)?.[1]);
    if (!Number.isInteger(table) || table < 1 || table > this.maxTables) return null;
    return constantTimeEquals(code, this.codeFor(table)) ? table : null;
  }
}
