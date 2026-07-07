import { NextResponse } from "next/server";
import { isValidPincode } from "@/lib/locations";

// Server-side proxy for the free India Post pincode lookup. No API key needed.
// This keeps the (optional) lookup off the browser and lets us fail gracefully
// when a corporate proxy/firewall blocks the outbound request.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LOOKUP_TIMEOUT_MS = 8_000;

type PincodeResult = {
  found: boolean;
  pincode: string;
  district?: string;
  state?: string;
  areas?: string[];
};

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const pincode = (searchParams.get("pincode") || "").trim();

  if (!isValidPincode(pincode)) {
    return NextResponse.json(
      { found: false, pincode, error: "Invalid pincode." },
      { status: 400 },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), LOOKUP_TIMEOUT_MS);

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      return NextResponse.json({ found: false, pincode }, { status: 200 });
    }

    const data: unknown = await res.json();
    const result = parsePostalResponse(data, pincode);
    return NextResponse.json(result, { status: 200 });
  } catch {
    // Network blocked / timeout / parse error — fail silently so the UI can
    // let the citizen type the address manually.
    return NextResponse.json({ found: false, pincode }, { status: 200 });
  } finally {
    clearTimeout(timeout);
  }
}

/** Safely extract district/state/areas from the India Post response shape. */
function parsePostalResponse(data: unknown, pincode: string): PincodeResult {
  if (!Array.isArray(data) || data.length === 0) {
    return { found: false, pincode };
  }

  const first = data[0] as {
    Status?: unknown;
    PostOffice?: unknown;
  };
  if (first.Status !== "Success" || !Array.isArray(first.PostOffice)) {
    return { found: false, pincode };
  }

  const offices = first.PostOffice as Array<{
    Name?: unknown;
    District?: unknown;
    State?: unknown;
  }>;
  if (offices.length === 0) return { found: false, pincode };

  const district =
    typeof offices[0].District === "string" ? offices[0].District : undefined;
  const state =
    typeof offices[0].State === "string" ? offices[0].State : undefined;
  const areas = offices
    .map((o) => (typeof o.Name === "string" ? o.Name : ""))
    .filter(Boolean)
    .slice(0, 8);

  return { found: true, pincode, district, state, areas };
}
