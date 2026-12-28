// Giải link rút gọn Google Maps (chạy trên Vercel)
const ORIGINS = ['https://tungit04315.github.io'];
const SHORT = /^https:\/\/(maps\.app\.goo\.gl\/|goo\.gl\/maps\/)/i;
const GOOGLE = /^(maps\.app\.goo\.gl|goo\.gl|consent\.google\.com|(www\.|maps\.)?google\.com(\.vn)?)$/;

module.exports = async (req, res) => {
  if (ORIGINS.includes(req.headers.origin)) res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
  res.setHeader('Vary', 'Origin');
  let url = String(req.query.url || '');
  if (!SHORT.test(url)) return res.status(400).json({ error: 'Chỉ nhận link rút gọn Google Maps.' });
  try {
    for (let i = 0; i < 5; i++) {
      const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(6000) });
      const loc = r.headers.get('location');
      if (!loc) break;
      let next = new URL(loc, url);
      if (next.hostname === 'consent.google.com') next = new URL(next.searchParams.get('continue'));
      if (next.protocol !== 'https:' || !GOOGLE.test(next.hostname)) break;
      url = next.href;
      if (/0x[0-9a-f]+(:|%3A)0x[0-9a-f]+/i.test(url)) return res.status(200).json({ url });
    }
    res.status(422).json({ error: 'Link này không chứa mã địa điểm.' });
  } catch {
    res.status(502).json({ error: 'Không mở được link, hãy thử lại.' });
  }
};
