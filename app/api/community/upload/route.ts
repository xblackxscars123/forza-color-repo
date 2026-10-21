import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import os from 'os';
import { withRateLimit } from '@/lib/utils/rateLimit';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
};

function detectImageType(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;
  // PNG
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return 'image/png';
  // JPEG
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  // GIF
  if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46) return 'image/gif';
  // WebP (RIFF .... WEBP)
  if (buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 && buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50) return 'image/webp';
  return null;
}

function normalizeUrlFromBlobResponse(blob: any): string {
  return blob?.url ?? blob?.publicUrl ?? blob?.pathname ?? blob?.key ?? '';
}

async function handler(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const filename = searchParams.get('filename');

  if (!filename) {
    return NextResponse.json({ error: 'Missing filename' }, { status: 400 });
  }

  // Sanitize extension only (no path traversal)
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  if (!ALLOWED_MIME[ext]) {
    return NextResponse.json({ error: 'Unsupported file type' }, { status: 400 });
  }

  let buffer: Buffer;
  try {
    buffer = Buffer.from(await request.arrayBuffer());
  } catch {
    return NextResponse.json({ error: 'Missing or invalid request body' }, { status: 400 });
  }

  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: 'File size must be between 1 byte and 5MB' }, { status: 413 });
  }

  // Verify magic bytes match claimed extension
  const detected = detectImageType(buffer);
  if (!detected || detected !== ALLOWED_MIME[ext]) {
    return NextResponse.json({ error: 'File content does not match image type' }, { status: 400 });
  }

  // Try Vercel Blob first if token is available
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { put } = await import('@vercel/blob');
      const blob = await put(filename, buffer, {
        access: 'public',
        contentType: ALLOWED_MIME[ext],
      });

      const url = normalizeUrlFromBlobResponse(blob);
      if (!url) {
        console.error('Vercel Blob response did not include a usable url field:', { filename, blob, derivedUrl: url });
        return NextResponse.json({ error: 'Upload succeeded but no usable public URL was returned' }, { status: 500 });
      }

      return NextResponse.json({ ...blob, url });
    } catch (error) {
      console.error('Vercel Blob upload failed, falling back to local storage:', { filename, error });
    }
  } else {
    console.warn('BLOB_READ_WRITE_TOKEN not set; using local upload fallback:', { filename });
  }

  // Local fallback: save to /tmp/uploads/
  try {
    const uploadsDir = path.join(os.tmpdir(), 'uploads');
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }

    const safeFilename = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
    const filePath = path.join(uploadsDir, safeFilename);

    await writeFile(filePath, buffer);

    return NextResponse.json({
      url: `/api/community/uploads/${safeFilename}`,
      pathname: `/tmp/uploads/${safeFilename}`,
    });
  } catch (error) {
    console.error('Local upload fallback failed:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}

export const POST = withRateLimit(handler, { max: 10, windowMs: 60 * 1000 });