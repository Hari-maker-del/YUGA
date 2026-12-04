import { NextResponse } from "next/server";
import { createSupabaseAdminClient, getCurrentUser } from "@/lib/supabase/server";
import { PRIVATE_BUCKET } from "@/lib/supabase/config";
import { MAX_UPLOAD_BYTES, sniffImage } from "@/lib/uploads";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Upload a private reference image (PNG/JPEG/WebP, ≤10 MB). */
export async function POST(request: Request) {
  let user;
  try {
    ({ user } = await getCurrentUser());
  } catch {
    return NextResponse.json({ ok: false, message: "We couldn't reach the account service. Please try again." }, { status: 503 });
  }
  if (!user) return NextResponse.json({ ok: false, message: "Please sign in." }, { status: 401 });
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ ok: false, message: "Uploads are not configured on this server yet." }, { status: 503 });
  if (!rateLimit(`upload:${user.id}`, 20, 60_000).allowed) {
    return NextResponse.json({ ok: false, message: "Too many uploads. Please wait a moment." }, { status: 429 });
  }

  if (Number(request.headers.get("content-length") ?? 0) > MAX_UPLOAD_BYTES + 64_000) {
    return NextResponse.json({ ok: false, message: "Images must be 10 MB or smaller." }, { status: 413 });
  }
  let file: File | null = null;
  try {
    const form = await request.formData();
    const value = form.get("file");
    file = value instanceof File ? value : null;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid upload." }, { status: 400 });
  }
  if (!file) return NextResponse.json({ ok: false, message: "Choose an image to upload." }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ ok: false, message: "Images must be 10 MB or smaller." }, { status: 413 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniffImage(bytes);
  if (!kind) return NextResponse.json({ ok: false, message: "Please upload a PNG, JPEG or WebP image." }, { status: 415 });

  const path = `${user.id}/uploads/${crypto.randomUUID()}.${kind.ext}`;
  const { error: upErr } = await admin.storage.from(PRIVATE_BUCKET).upload(path, bytes, { contentType: kind.mime, upsert: false });
  if (upErr) {
    console.error("[uploads]", upErr);
    return NextResponse.json({ ok: false, message: "Upload failed. Please try again." }, { status: 502 });
  }
  const { data: asset, error } = await admin
    .from("uploaded_assets")
    .insert({ user_id: user.id, storage_path: path, mime_type: kind.mime, size_bytes: bytes.length })
    .select("id")
    .single();
  if (error || !asset) {
    await admin.storage.from(PRIVATE_BUCKET).remove([path]);
    return NextResponse.json({ ok: false, message: "Upload failed. Please try again." }, { status: 502 });
  }
  const { data: signed } = await admin.storage.from(PRIVATE_BUCKET).createSignedUrl(path, 60 * 60);
  return NextResponse.json({ ok: true, id: asset.id, previewUrl: signed?.signedUrl ?? null });
}
