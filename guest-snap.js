(() => {
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const publicOrigin = 'https://yeonho-youngeun.github.io';
  if (!local && location.origin !== publicOrigin) return;

  const button = document.querySelector('.guest-snap-upload');
  const input = document.getElementById('snapInput');
  const status = document.getElementById('snapStatus');
  const endpoint = local
    ? '/api/guest-snap'
    : 'https://zgyrubqycytyhexmsuol.supabase.co/functions/v1/wedding-guest-snap';
  let testCode = '';

  async function initialize() {
    const response = await fetch(endpoint, { cache: 'no-store' });
    if (!response.ok) return;
    const { enabled, maxBytes } = await response.json();
    if (!enabled) return;

    document.querySelector('#snap .snap-date').textContent = '사진 및 영상 업로드를 테스트할 수 있어요.';
    status.textContent = '파일당 최대 100MB';
    button.disabled = false;
    input.disabled = false;
    button.addEventListener('click', () => {
      if (!local && !testCode) testCode = window.prompt('게스트 스냅 테스트 코드를 입력해 주세요.')?.trim() || '';
      if (local || testCode) input.click();
    });
    input.addEventListener('change', async () => {
      const files = Array.from(input.files);
      if (!files.length) return;
      button.disabled = true;
      let uploaded = 0;
      let errorMessage = '';
      for (const [index, file] of files.entries()) {
        if (!file.size || file.size > maxBytes) {
          errorMessage = '파일은 하나당 최대 100MB까지 올릴 수 있어요.';
          continue;
        }
        status.textContent = `${index + 1}/${files.length} 업로드 중…`;
        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': file.type || 'application/octet-stream',
              'X-Snap-Filename': encodeURIComponent(file.name),
              ...(!local && { 'X-Snap-Test-Code': testCode }),
            },
            body: file,
          });
          const result = await response.json();
          if (response.ok && result.uploaded) uploaded++;
          else {
            errorMessage = result.error || '파일을 저장하지 못했어요.';
            if (response.status === 401) {
              testCode = '';
              break;
            }
          }
        } catch {
          errorMessage = '연결이 끊겼어요. 다시 시도해 주세요.';
        }
      }
      status.textContent = `${files.length}개 중 ${uploaded}개 업로드 완료${errorMessage ? ` · ${errorMessage}` : ''}`;
      input.value = '';
      button.disabled = false;
    });
  }

  initialize().catch(() => {});
})();
