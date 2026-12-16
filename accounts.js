// Account actions for the main invitation. Shared logic lives in secure-data.js.
document.querySelectorAll('.copy-account').forEach(button => {
 button.addEventListener('click', async () => {
  const status = document.getElementById('accountStatus');
  const copied = await window.secureData.copyAccount(button.dataset.accountId);
  if (status) status.textContent = copied ? '계좌번호를 복사했습니다.' : '복사에 실패했습니다. 브라우저의 클립보드 권한을 확인해 주세요.';
 });
});

document.querySelectorAll('[data-kakaopay-open]').forEach(button => {
 button.addEventListener('click', async () => {
  const row = button.closest('.account-row');
  const accountId = button.dataset.accountId || row?.querySelector('.copy-account')?.dataset.accountId;
  const status = document.getElementById('accountStatus');
  const copied = await window.secureData.openKakaoPay(accountId);
  if (status) status.textContent = copied
   ? '계좌번호를 복사했어요. 카카오페이 앱을 여는 중입니다.'
   : "카카오페이 앱을 여는 중입니다. '계좌 복사' 버튼으로 계좌번호를 복사해 주세요.";
 });
});
