// Main invitation only. Prevent overlapping copies for different recipients.
const accountButtons = document.querySelectorAll('.copy-account, [data-kakaobank-open]');
accountButtons.forEach(button => {
 button.addEventListener('click', async () => {
  const status = document.getElementById('accountStatus');
  const openBank = button.hasAttribute('data-kakaobank-open')
   && (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  accountButtons.forEach(item => { item.disabled = true; });
  try {
   const copied = await window.secureData.copyAccount(button.dataset.accountId).catch(() => false);
   if (!copied) {
    status.textContent = '복사에 실패했습니다. 브라우저의 클립보드 권한을 확인해 주세요.';
    return;
   }
   status.textContent = '계좌번호를 복사했습니다.';
   if (openBank) {
    status.textContent += ' 카카오뱅크가 열리지 않으면 은행 앱에 직접 붙여넣어 주세요.';
    try {
     window.location.assign('kakaobank://');
    } catch {
     // Keep the copy confirmation visible if the browser blocks app links.
    }
   }
  } finally {
   accountButtons.forEach(item => { item.disabled = false; });
  }
 });
});
