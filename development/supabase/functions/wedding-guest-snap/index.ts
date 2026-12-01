const maxBytes = 100 * 1024 * 1024;
const publicOrigin = 'https://yeonho-youngeun.github.io';
const mediaType = /^(image\/(jpeg|png|webp|gif|heic|heif|avif)|video\/(mp4|quicktime|webm|3gpp))$/;

Deno.serve(async request => {
  if (request.headers.get('Origin') !== publicOrigin) return new Response(null, { status: 403 });
  const headers = {
    'Access-Control-Allow-Origin': publicOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type, x-snap-filename, x-snap-test-code',
    'Cache-Control': 'no-store',
    'Vary': 'Origin',
  };
  const result = (data: object, status = 200) => Response.json(data, { status, headers });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  const code = Deno.env.get('GUEST_SNAP_TEST_CODE');
  const folderId = Deno.env.get('GUEST_SNAP_DRIVE_FOLDER_ID');
  const credentials = Deno.env.get('GUEST_SNAP_DRIVE_CREDENTIALS');
  const enabled = Boolean(code && folderId && credentials && Deno.env.get('GUEST_SNAP_TEST_ENABLED') === 'true');
  if (request.method === 'GET') return result({ enabled, maxBytes });
  if (request.method !== 'POST') return result({ error: '지원하지 않는 요청이에요.' }, 405);
  if (!enabled) return result({ error: '테스트 업로드가 닫혀 있어요.' }, 403);
  const supplied = request.headers.get('X-Snap-Test-Code') || '';
  const expected = new TextEncoder().encode(code);
  const actual = new TextEncoder().encode(supplied);
  const [left, right] = await Promise.all([crypto.subtle.digest('SHA-256', expected), crypto.subtle.digest('SHA-256', actual)]);
  let mismatch = 0;
  new Uint8Array(left).forEach((byte, index) => mismatch |= byte ^ new Uint8Array(right)[index]);
  if (mismatch) return result({ error: '테스트 코드를 확인해 주세요.' }, 401);
  let config;
  try { config = JSON.parse(credentials!); }
  catch { return result({ error: 'Google Drive 연결 설정을 확인해 주세요.' }, 503); }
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
      body: JSON.stringify({ name: `${crypto.randomUUID().slice(0, 8)}-${name}`, parents: [folderId] }),
      signal: AbortSignal.timeout(15000),
    });
    const uploadUrl = session.headers.get('location');
    if (!session.ok || !uploadUrl || new URL(uploadUrl).origin !== 'https://www.googleapis.com') {
      return result({ error: 'Google Drive에서 업로드를 시작하지 못했어요.' }, 502);
    }
    const bytes = await request.arrayBuffer();
    if (bytes.byteLength !== size) return result({ error: '파일 크기를 확인해 주세요.' }, 400);
    const uploadOptions: RequestInit = {
      method: 'PUT',
      headers: { 'Content-Type': type },
      body: bytes,

      redirect: 'error',
      signal: AbortSignal.timeout(120000),
    };
    const uploaded = await fetch(uploadUrl, uploadOptions);
    if (!uploaded.ok) return result({ error: 'Google Drive에 파일을 저장하지 못했어요.' }, 502);
    return result({ uploaded: true });
  } catch (error) {
    console.error('Guest Snap upload error', error instanceof Error ? error.name : 'unknown');
    return result({ error: '업로드 중 연결이 끊겼어요. 다시 시도해 주세요.' }, 502);
  }
});
