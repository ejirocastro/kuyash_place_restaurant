"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { api, endpoints, errorMessage } from "@/lib/api";
import type { Reservation } from "@/lib/reservations";
import type { HistoricalOrder } from "@/lib/store/orderHistoryStore";
import OrderCard from "./OrderCard";
import ReservationCard from "./ReservationCard";
import { border } from "./ui";

/** Finds an order or reservation number in a scanned link or typed text */
function findCode(text: string): string | null {
  return /\b(KYS|RSV)-[A-Z0-9]{5}-[A-Z0-9]{5}\b/.exec(text.toUpperCase())?.[0] ?? null;
}

type Found = { order: HistoricalOrder } | { reservation: Reservation };

export default function Scanner() {
  const video = useRef<HTMLVideoElement>(null);
  const [scanning, setScanning] = useState(false);
  const [typed, setTyped] = useState("");
  const [message, setMessage] = useState("");
  const [found, setFound] = useState<Found | null>(null);

  const open = useCallback(async (text: string) => {
    const code = findCode(text);
    if (!code) return setMessage("That isn't a Kuyash Place order or reservation code.");
    setMessage("");
    try {
      setFound(await api<Found>((code.startsWith("KYS") ? endpoints.order(code) : endpoints.reservation(code))));
    } catch (err) {
      setFound(null);
      setMessage(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    if (!scanning) return;
    let stopped = false;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout>;

    (async () => {
      try {
        if (!navigator.mediaDevices) throw new Error("insecure");
        const [{ default: jsQR }, media] = await Promise.all([
          import("jsqr"),
          navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } } }),
        ]);
        stream = media;
        if (stopped || !video.current) return media.getTracks().forEach((t) => t.stop());
        video.current.srcObject = media;
        await video.current.play();
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d", { willReadFrequently: true })!;
        const read = () => {
          const v = video.current;
          if (stopped || !v) return;
          if (v.videoWidth) {
            // 640px is plenty to read a code and keeps older phones quick
            const scale = Math.min(1, 640 / v.videoWidth);
            canvas.width = v.videoWidth * scale;
            canvas.height = v.videoHeight * scale;
            context.drawImage(v, 0, 0, canvas.width, canvas.height);
            const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
            const result = jsQR(data, width, height, { inversionAttempts: "dontInvert" });
            if (result?.data) {
              navigator.vibrate?.(80);
              setScanning(false);
              return void open(result.data);
            }
          }
          timer = setTimeout(read, 150);
        };
        read();
      } catch (err) {
        if (stopped) return;
        setScanning(false);
        setMessage(
          err instanceof DOMException && err.name === "NotAllowedError"
            ? "Camera access is blocked. Allow it in your browser settings, or type the code below."
            : window.isSecureContext
              ? "We couldn't start the camera. Type the code below instead."
              : "The camera only works on the secure (https) site. Type the code below instead."
        );
      }
    })();

    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [scanning, open]);

  const updateWith = (kind: "orders" | "reservations", id: string) => async (change: Record<string, string>) => {
    try {
      setFound(await api<Found>(endpoints.staff.item(kind, id), { method: "PATCH", body: change }));
    } catch (err) {
      setMessage(errorMessage(err));
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <h1 className="font-black text-2xl sm:text-3xl mb-1" style={{ fontFamily: "var(--font-playfair)" }}>Scan a customer&apos;s code</h1>
      <p className="text-sm mb-5" style={{ color: "var(--text-muted)" }}>Works with order and reservation codes.</p>

      {scanning ? (
        <div className="relative rounded-xl overflow-hidden bg-black aspect-square">
          <video ref={video} playsInline muted className="w-full h-full object-cover" />
          <div className="absolute inset-[18%] rounded-2xl border-4 border-white/80" aria-hidden="true" />
          <button onClick={() => setScanning(false)} className="absolute bottom-4 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-full bg-white text-sm font-bold">Stop</button>
        </div>
      ) : (
        <button onClick={() => { setFound(null); setMessage(""); setScanning(true); }}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white hover:opacity-90" style={{ background: "var(--red)" }}>
          <Camera className="w-5 h-5" /> {found ? "Scan another" : "Open camera"}
        </button>
      )}

      <form onSubmit={(e) => { e.preventDefault(); setScanning(false); open(typed); }} className="flex gap-2 mt-4">
        <label htmlFor="typed-code" className="sr-only">Order or reservation code</label>
        <input id="typed-code" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Or type it: KYS-XXXXX-XXXXX" autoCapitalize="characters" autoComplete="off"
          className="flex-1 min-w-0 px-4 py-3 rounded-lg border bg-white text-base" style={border} />
        <button className="px-5 rounded-lg font-bold text-sm text-white" style={{ background: "var(--black)" }}>Find</button>
      </form>

      <div aria-live="polite" className="mt-5">
        {message && <p className="p-4 rounded-lg text-sm font-semibold" style={{ background: "#fffbeb", color: "#92400e" }}>{message}</p>}
        {found && "order" in found && <OrderCard order={found.order} onUpdate={updateWith("orders", found.order.orderId)} />}
        {found && "reservation" in found && <ReservationCard reservation={found.reservation} onUpdate={updateWith("reservations", found.reservation.id)} />}
      </div>
    </div>
  );
}
