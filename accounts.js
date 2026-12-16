document.querySelectorAll('.copy-account').forEach(button => {
 button.addEventListener('click', async () => {
  const status = document.getElementById('accountStatus');
  const account = await window.secureData.get('account', button.dataset.accountId);
  try { await navigator.clipboard.writeText(account); status.textContent = '계좌번호를 복사했습니다.'; }
  catch { status.textContent = '복사에 실패했습니다. 브라우저의 클립보드 권한을 확인해 주세요.'; }
 });
});

document.querySelectorAll('[data-kakaopay-open]').forEach(button => {
 button.addEventListener('click', async () => {
  const row = button.closest('.account-row');
  const accountId = button.dataset.accountId || row?.querySelector('.copy-account')?.dataset.accountId;
  const account = accountId ? await window.secureData.get('account', accountId) : '';
  const status = document.getElementById('accountStatus');
  let copied = false;

  if (account) {
   try { await navigator.clipboard.writeText(account); copied = true; }
   catch { /* Continue to the bank app even if clipboard access is unavailable. */ }
  }

  if (status) status.textContent = copied
   ? '계좌번호를 복사했어요. 카카오페이 앱을 여는 중입니다.'
   : "카카오페이 앱을 여는 중입니다. '계좌 복사' 버튼으로 계좌번호를 복사해 주세요.";

  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const isAndroid = /Android/.test(navigator.userAgent);
  const fallback = isIOS
   ? 'https://apps.apple.com/kr/app/id1464496236'
   : 'https://play.google.com/store/apps/details?id=com.kakaopay.app';
  let fallbackTimer = window.setTimeout(() => {
   if (document.visibilityState !== 'hidden') window.location.href = fallback;
  }, 1800);
  document.addEventListener('visibilitychange', () => {
   if (document.visibilityState === 'hidden') window.clearTimeout(fallbackTimer);
  }, { once: true });

  window.location.href = isAndroid
   ? 'intent://#Intent;scheme=kakaopay;package=com.kakaopay.app;end'
   : 'kakaopay://';
 });
});
