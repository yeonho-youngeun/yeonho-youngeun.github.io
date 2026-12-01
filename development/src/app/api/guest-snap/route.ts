import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

const maxBytes = 100 * 1024 * 1024;
const credentialPath = join(process.cwd(), '.env.snap-drive.json');
const folderId = '1oiraEe-LGXytp5fs2FgRmLfyX5BjPrTV';
const mediaType = /^(image\/(jpeg|png|webp|gif|heic|heif|avif)|video\/(mp4|quicktime|webm|3gpp))$/;

function loopbackOrigin(request: Request) {
  const host = request.headers.get('host') || '';
  return /^(localhost|127\.0\.0\.1|\[::1\])(:[0-9]+)?$/.test(host) ? `http://${host}` : null;
}

async function settings(request: Request) {
  if (process.env.NODE_ENV !== 'development' || !loopbackOrigin(request)) return null;
  const config = await readFile(credentialPath, 'utf8').then(JSON.parse).catch(() => null);
  return config?.test_uploads === true && config.client_id && config.client_secret && config.refresh_token ? config : null;
}

function result(data: object, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function GET(request: Request) {
  return result({ enabled: Boolean(await settings(request)), maxBytes });
}

export async function POST(request: Request) {
  const config = await settings(request);
  if (!config || request.headers.get('origin') !== loopbackOrigin(request)) {
    return result({ error: '테스트 업로드가 닫혀 있어요.' }, 403);
  }
  const type = request.headers.get('content-type') || '';
  const size = Number(request.headers.get('content-length'));
  let name: string;
  try {
    name = decodeURIComponent(request.headers.get('x-snap-filename') || '').trim();
  } catch {
    return result({ error: '파일 이름을 확인해 주세요.' }, 400);
  }
  if (!mediaType.test(type) || !name || name.length > 255 || /[\x00-\x1f/\\]/.test(name)) {
    return result({ error: '지원되는 사진 또는 영상 파일을 선택해 주세요.' }, 400);
  }
  if (!Number.isSafeInteger(size) || size <= 0 || size > maxBytes || !request.body) {
    return result({ error: '파일은 하나당 최대 100MB까지 올릴 수 있어요.' }, 413);
  }

  try {
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      body: new URLSearchParams({
        client_id: config.client_id,
        client_secret: config.client_secret,
        refresh_token: config.refresh_token,
        grant_type: 'refresh_token',
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!tokenResponse.ok) return result({ error: 'Google Drive 연결을 다시 확인해 주세요.' }, 502);
    const { access_token } = await tokenResponse.json();
    const session = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=id', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${access_token}`,
        'Content-Type': 'application/json',
        'X-Upload-Content-Type': type,
        'X-Upload-Content-Length': String(size),
      },
      body: JSON.stringify({ name: `${randomUUID().slice(0, 8)}-${name}`, parents: [folderId] }),
      signal: AbortSignal.timeout(15000),
    });
    const uploadUrl = session.headers.get('location');
    if (!session.ok || !uploadUrl || new URL(uploadUrl).origin !== 'https://www.googleapis.com') {
      return result({ error: 'Google Drive에서 업로드를 시작하지 못했어요.' }, 502);
    }
    const uploadOptions: RequestInit & { duplex: 'half' } = {
      method: 'PUT',
      headers: { 'Content-Type': type, 'Content-Length': String(size) },
      body: request.body,
      duplex: 'half',
      redirect: 'error',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(180000)]),
    };
    const uploaded = await fetch(uploadUrl, uploadOptions);
    if (!uploaded.ok) return result({ error: 'Google Drive에 파일을 저장하지 못했어요.' }, 502);
    return result({ uploaded: true });
  } catch {
    return result({ error: '업로드 중 연결이 끊겼어요. 다시 시도해 주세요.' }, 502);
  }
}
