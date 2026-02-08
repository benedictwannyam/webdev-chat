import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { requireAdmin } from "@/lib/adminGuard";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin.ok) return NextResponse.json({ error: "Unauthorized" }, { status: admin.status });

  const form = await req.formData();
  const file = form.get("file");

  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }

  const type = file.type || "";
  const ext = ALLOWED.get(type);
  if (!ext) {
    return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const dir = path.join(process.cwd(), "public", "landing");
  await fs.mkdir(dir, { recursive: true });

  const filename = `founder.${ext}`;
  const filePath = path.join(dir, filename);
  await fs.writeFile(filePath, buf);

  const metaPath = path.join(dir, "founder.json");
  const src = `/landing/${filename}`;
  await fs.writeFile(
    metaPath,
    JSON.stringify({ src, updatedAt: new Date().toISOString() }, null, 2)
  );

  return NextResponse.json({ ok: true, src });
}
