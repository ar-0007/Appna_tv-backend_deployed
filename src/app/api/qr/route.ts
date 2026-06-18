import { NextResponse } from "next/server";
import QRCode from "qrcode";

// Returns a PNG QR code for any text/URL. The Android box loads this directly
// (via Coil) so the app needs no on-device QR library.
// GET /api/qr?data=<url>&size=480
export async function GET(req: Request) {
  const url = new URL(req.url);
  const data = url.searchParams.get("data");
  const size = Math.min(Number(url.searchParams.get("size") ?? "480"), 1080);
  if (!data) return NextResponse.json({ error: "data required" }, { status: 400 });

  const png = await QRCode.toBuffer(data, {
    type: "png",
    width: size,
    margin: 1,
    color: { dark: "#160D06", light: "#F3EAD8" }, // coffee theme
    errorCorrectionLevel: "M",
  });

  return new NextResponse(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "no-store",
    },
  });
}
