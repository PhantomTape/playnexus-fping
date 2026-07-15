import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { FpingScanner } from "@/src/lib/fping-scanner";

const optionsSchema = z.object({
  targets: z.array(z.string().min(1)),
  count: z.number().int().min(1).max(100).optional(),
  interval: z.number().int().min(10).max(10000).optional(),
  timeout: z.number().int().min(50).max(60000).optional(),
  size: z.number().int().min(8).max(65507).optional(),
  verbose: z.boolean().optional(),
});

const scanner = new FpingScanner();

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const options = optionsSchema.parse(json);
    const result = await scanner.scan(options);
    return NextResponse.json({ ok: true, result });
  } catch (error: any) {
    console.error("fping scan error:", error);
    return NextResponse.json(
      { ok: false, error: error.message ?? "Unknown error" },
      { status: 400 },
    );
  }
}


