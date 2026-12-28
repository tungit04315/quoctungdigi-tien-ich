(() => {
const API = (location.hostname.endsWith('.vercel.app') ? '' : 'https://quoctungdigi-tien-ich.vercel.app') + '/api/resolve';
// Đổi cặp mã 0x…:0x… trong link Maps thành Place ID
function toPlaceId(a, b) {
  const v = new DataView(new ArrayBuffer(20));
  v.setUint8(0, 10); v.setUint8(1, 18); v.setUint8(2, 9); v.setBigUint64(3, BigInt(a), true);
  v.setUint8(11, 17); v.setBigUint64(12, BigInt(b), true);
  return btoa(String.fromCharCode(...new Uint8Array(v.buffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}
function parse(s) {
  if (/^ChIJ[\w-]{10,}$/.test(s)) return s;
  try { s = decodeURIComponent(s); } catch {}
  const id = s.match(/(?:place_?id[=:])(ChIJ[\w-]+)/i);
  if (id) return id[1];
  const re = /(0x[0-9a-f]{1,16}):(0x[0-9a-f]{1,16})/i;
  const m = s.match(new RegExp('(?:!1s|ftid=)' + re.source, 'i')) || s.match(re);
  return m && toPlaceId(m[1], m[2]);
}
let link = '';
async function make() {
  const msg = $('#rmsg'), out = $('#rout'), btn = $('#rgo');
  let s = $('#rin').value.trim();
  out.hidden = true; msg.textContent = '';
  btn.disabled = true;
  try {
    const short = s.match(/https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)\/\S+/i);
    if (short) {
      msg.textContent = 'Đang mở link rút gọn…';
      const d = await (await fetch(API + '?url=' + encodeURIComponent(short[0]))).json();
      if (!d.url) throw Error(d.error);
      s = d.url;
    }
    const id = parse(s);
    if (!id) throw Error('Không tìm thấy mã địa điểm. Hãy dán Place ID hoặc link đầy đủ của địa điểm.');
    link = 'https://search.google.com/local/writereview?placeid=' + id;
    $('#rlink').value = link; $('#ropen').href = link; out.hidden = false;
    msg.textContent = 'Hãy mở thử link để kiểm tra đúng địa điểm trước khi gửi khách.';
    if (!window.qrcode) await script('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js');
    const q = qrcode(0, 'M'); q.addData(link); q.make();
    const c = $('#qr'), x = c.getContext('2d'), n = q.getModuleCount(), k = Math.floor(600 / (n + 8)), o = (600 - n * k) / 2;
    x.fillStyle = '#fff'; x.fillRect(0, 0, 600, 600); x.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let i = 0; i < n; i++) if (q.isDark(r, i)) x.fillRect(o + i * k, o + r * k, k, k);
  } catch (e) {
    msg.textContent = e instanceof TypeError || e instanceof SyntaxError ? 'Không kết nối được máy chủ, hãy thử lại.' : e.message || 'Không tải được mã QR, hãy kiểm tra mạng.';
  } finally { btn.disabled = false; }
}
$('#rgo').onclick = make;
$('#rin').onkeydown = e => { if (e.key === 'Enter') make(); };
$('#rcopy').onclick = async () => {
  try { await navigator.clipboard.writeText(link); $('#rmsg').textContent = 'Đã sao chép link.'; }
  catch { $('#rlink').select(); $('#rmsg').textContent = 'Hãy nhấn Ctrl/⌘ + C để sao chép.'; }
};
$('#qdl').onclick = () => $('#qr').toBlob(b => dl(b, 'qr-danh-gia.png'));
$('#qprint').onclick = () => print();
})();
