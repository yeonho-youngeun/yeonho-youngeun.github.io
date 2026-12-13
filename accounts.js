document.querySelectorAll('.copy-account').forEach(button => {
 button.addEventListener('click', async () => {
  const status = document.getElementById('accountStatus');
  try { await navigator.clipboard.writeText(button.dataset.account); status.textContent = '계좌번호를 복사했습니다.'; }
  catch { status.textContent = '계좌번호: ' + button.dataset.account; }
 });
});

document.querySelectorAll('[data-kakaobank-open]').forEach(button => {
 button.addEventListener('click', async () => {
  const row = button.closest('.account-row');
  const account = button.dataset.account || row?.querySelector('.copy-account')?.dataset.account;
  const status = document.getElementById('accountStatus');
  let copied = false;

  if (account) {
   try { await navigator.clipboard.writeText(account); copied = true; }
   catch { /* Continue to the bank app even if clipboard access is unavailable. */ }
  }

  if (status) status.textContent = copied
   ? '계좌번호를 복사했어요. 카카오뱅크 앱을 여는 중입니다.'
   : '카카오뱅크 앱을 여는 중입니다. 계좌번호는 직접 복사해 주세요.';

  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const isAndroid = /Android/.test(navigator.userAgent);
  const fallback = isIOS
   ? 'https://apps.apple.com/kr/app/id1258016944'
   : 'https://play.google.com/store/apps/details?id=com.kakaobank.channel';
  let fallbackTimer = window.setTimeout(() => {
   if (document.visibilityState !== 'hidden') window.location.href = fallback;
  }, 1800);
  document.addEventListener('visibilitychange', () => {
   if (document.visibilityState === 'hidden') window.clearTimeout(fallbackTimer);
  }, { once: true });

  window.location.href = isAndroid
   ? 'intent://transfer#Intent;scheme=kakaobank;package=com.kakaobank.channel;end'
   : 'kakaobank://transfer';
 });
});
