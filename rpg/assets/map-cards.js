// Cards of the Wedding Story map tab. Rendered with the React instance of the game bundle.
const img = name => new URL(`map-ui/${name}.${name === "city" ? "png" : "svg"}`, import.meta.url).href;
const ADDRESS = '서울특별시 구로구 새말로 97';
const KAKAO_PATH = 'M12 3C6.9 3 3 6.4 3 10.6c0 2.4 1.3 4.5 3.5 5.8L5.7 20l4.2-2.1c.7.2 1.4.3 2.1.3 5.1 0 9-3.4 9-7.6S17.1 3 12 3z';

export default function mapCards(React, { toast, links, names, copyAccount }) {
  const h = React.createElement;
  const card = (key, icon, title, ...children) => h('section', { className: 'mk-card', key },
    h('h2', { className: 'mk-h' }, h('img', { src: img(icon), alt: '' }), h('span', null, title)), ...children);
  const line = (no, cls) => h('em', { className: cls }, no);
  const bus = (kind, color, numbers) => h('div', { className: 'mk-bus' }, h('b', { className: color }, kind), h('span', null, numbers));
  const bold = text => h('b', null, text);
  const mapIcon = provider => h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true },
    h('rect', { x: 1, y: 1, width: 22, height: 22, rx: 6, fill: provider === 'kakao' ? '#ffe231' : '#03b961', stroke: '#65391c', strokeWidth: 1.4 }),
    provider === 'kakao'
      ? h('path', { fill: '#2569be', fillRule: 'evenodd', d: 'M12 20S5.6 14 5.6 10a6.4 6.4 0 1 1 12.8 0C18.4 14 12 20 12 20ZM12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5Z' })
      : h('path', { fill: '#fff', d: 'M6 6h4l4 6V6h4v12h-4l-4-6v6H6Z' }));
  const link = (label, href, provider) => h('a', { className: 'mk-btn', href, target: '_blank', rel: 'noopener noreferrer' }, mapIcon(provider), label);
  const copyAddress = async () => {
    try { await navigator.clipboard.writeText(ADDRESS); toast('주소를 복사했습니다'); }
    catch { toast('복사하지 못했습니다. 다시 시도해 주세요.'); }
  };
  const account = (role, name, id) => ({ role, name, id });

  return h('div', { className: 'mk' },
    card('hall', 'pin', '웨딩홀 위치',
      h('img', { className: 'mk-city', src: img('city'), alt: '' }),
      h('p', { className: 'mk-strong' }, '웨딩시티 신도림 그랜드볼룸 (11층)'),
      h('p', null, ADDRESS, h('br'), '신도림 테크노마트'),
      h('div', { className: 'mk-btns' }, link('카카오맵', links.kakao, 'kakao'), link('네이버지도', links.naver, 'naver'),
        h('button', { type: 'button', className: 'mk-btn', onClick: copyAddress }, '주소 복사'))),
    card('subway', 'train', '지하철',
      h('p', { className: 'mk-strong mk-line' }, line('1', 'l1'), '호선 ', line('2', 'l2'), '호선 신도림역'),
      h('p', { className: 'mk-exit' }, '3번 출구'),
      h('ol', { className: 'mk-way' },
        h('li', null, '밖으로 나가지 않고 ', bold('테크노마트'), '로 직진'),
        h('li', null, '지하 1층 ', bold('스타벅스 옆 통로'), ' 이용'),
        h('li', null, bold('저층부 엘리베이터'), '로 ', bold('11층')))),
    card('bus', 'bus', '버스',
      h('div', { className: 'mk-stop' }, '신도림역 17-102 · 3번 출구 쪽'),
      bus('지선', 'g', '5619, 6411, 6511, 6611'), bus('직행', 'r', '5200'), bus('마을', 'v', '영등포09, 영등포12, 영등포13'),
      h('div', { className: 'mk-stop' }, '신도림역 17-001 · 1번 출구 쪽'),
      h('p', { className: 'mk-note' }, '하차 후 지하보도로 3번 출구 방면 이동,', h('br'), '테크노마트 지하 1층 통로를 이용해 주세요.'),
      bus('간선', 'b', '160, 503, 600, 660, 662'), bus('지선', 'g', '5615, 5714, 6512, 6515, 6516, 6637, 6640A, 6713'),
      bus('직행', 'r', '301, 320'), bus('일반', 'n', '10, 11-1, 11-2, 83, 88, 530'), bus('공항', 'a', '6018')),
    card('parking', 'park', '주차',
      h('p', { className: 'mk-strong' }, '테크노마트 지하주차장 B3~B7'),
      h('p', null, bold('지하 저층부 11번 기둥'), ' 쪽이 가깝습니다.'),
      h('div', { className: 'mk-free' }, h('b', null, '3시간 무료 주차'), h('span', null, '8층 연회장 키오스크에서 주차정산'))),
    card('account', 'gift', '마음 전하실 곳',
      h(Accounts, { React, copyAccount, rows: [account('신랑', names.groom, 'groom'), account('신부', names.bride, 'bride')] })));
}

function Accounts({ React, rows, copyAccount }) {
  const h = React.createElement;
  const [status, setStatus] = React.useState('');
  const pending = '계좌번호를 복사하고 있어요.';
  const [active, select] = React.useState(null);
  const copyAndOpenBank = async (role, id) => {
    select(id);
    setStatus(pending);
    const copied = await window.secureData.copyAccount(id).catch(() => false);
    if (!copied) {
      setStatus('계좌번호를 복사하지 못했어요. 클립보드 권한을 확인한 뒤 다시 시도해 주세요.');
      return;
    }
    const message = role + ' 계좌번호를 복사했어요.';
    if (!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      setStatus(message);
      return;
    }
    setStatus(message + ' 카카오뱅크가 열리지 않으면 은행 앱에서 직접 붙여넣어 주세요.');
    try {
      window.location.assign('kakaobank://');
    } catch {
      // In-app browsers may block external apps. Keep the copy confirmation visible.
    }
  };
  return rows.map(({role, name, id}) => h('div', { key: id, className: 'mk-acc' },
    h('div', null, h('b', null, role + ' ' + name), h('small', null, '카카오뱅크')),
    h('button', { type: 'button', className: 'mk-btn', disabled: status === pending, onClick: () => { select(null); copyAccount(id); }, 'aria-label': role + ' 계좌번호 복사' }, '복사'),
    h('button', { type: 'button', className: 'mk-btn pay', disabled: status === pending, onClick: () => copyAndOpenBank(role, id), 'aria-label': role + ' 계좌번호 복사 및 카카오뱅크 열기' },
      h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true }, h('path', { fill: 'currentColor', d: KAKAO_PATH })), '뱅크'),
    active === id && status && h('p', { role: 'status', style: { gridColumn: '1 / -1', fontSize: 14 } }, status)));
}
