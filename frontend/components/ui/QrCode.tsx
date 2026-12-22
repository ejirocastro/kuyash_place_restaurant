import { create } from "qrcode";

interface QrCodeProps {
  value: string;
  /** Read out by screen readers, e.g. "QR code for order KYS-…" */
  label: string;
  className?: string;
}

const QUIET_ZONE = 4;

/**
 * A QR code as crisp SVG at any size. Always black on white with the standard quiet zone,
 * which is what phone cameras read most reliably. Level Q still scans with a quarter of it damaged.
 */
export default function QrCode({ value, label, className }: QrCodeProps) {
  const { modules } = create(value, { errorCorrectionLevel: "Q" });
  const size = modules.size + QUIET_ZONE * 2;
  let path = "";
  for (let y = 0; y < modules.size; y++) {
    for (let x = 0; x < modules.size; x++) {
      if (!modules.get(y, x)) continue;
      let run = 1;
      while (x + run < modules.size && modules.get(y, x + run)) run++;
      path += `M${x + QUIET_ZONE} ${y + QUIET_ZONE}h${run}v1h-${run}z`;
      x += run;
    }
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} className={className} shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#0F0F0F" />
    </svg>
  );
}
