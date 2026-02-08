import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const metaPath = path.join(process.cwd(), "public", "landing", "founder.json");

export async function GET() {
  try {
    const raw = await fs.readFile(metaPath, "utf8");
    const data = JSON.parse(raw);
    const src = typeof data?.src === "string" ? data.src : null;
    return NextResponse.json({ src });
  } catch {
    return NextResponse.json({ src: null });
  }
}
