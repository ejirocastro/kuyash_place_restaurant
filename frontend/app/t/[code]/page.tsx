import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { services } from "@/server/container";
import StartTableOrder from "./StartTableOrder";

export const metadata: Metadata = pageMetadata({
  title: "Order at your table",
  description: "Order from your table at Kuyash Place.",
  path: "/menu",
  noIndex: true,
});

/** Where the QR code on each table leads */
export default async function Page({ params }: PageProps<"/t/[code]">) {
  const { code } = await params;
  const table = services().tables.tableFor(code);
  if (table) return <StartTableOrder table={table} code={code} />;

  return (
    <main className="min-h-screen flex items-center justify-center px-4 text-center" style={{ background: "var(--off-white)" }}>
      <div className="max-w-sm">
        <h1 className="font-black text-2xl sm:text-3xl mb-2" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
          This table code isn&apos;t valid
        </h1>
        <p className="text-sm sm:text-base mb-6" style={{ color: "var(--text-muted)" }}>
          Please scan the code on your table again, or ask a member of staff.
        </p>
        <Link href="/menu" className="inline-block px-6 py-3 rounded-full text-sm font-bold text-white" style={{ background: "var(--red)" }}>
          Browse the menu
        </Link>
      </div>
    </main>
  );
}
