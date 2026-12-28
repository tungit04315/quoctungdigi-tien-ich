$('#cgo').onclick = () => {
  const R = Math.round($('#cr').value * 100), T = Math.round($('#ct').value * 100), n = +$('#cn').value;
  const big = $('#cbig'), note = $('#cnote');
  big.textContent = '—';
  if (!(R >= 100 && R <= 500 && T >= 100 && T <= 500 && Number.isInteger(n) && n >= 1))
    return note.textContent = 'Nhập điểm từ 1 đến 5 và số đánh giá từ 1 trở lên.';
  if (T <= R) { big.textContent = 0; return note.textContent = 'Bạn đã đạt mức điểm này.'; }
  if (T === 500) return note.textContent = 'Không thể đạt tròn 5.0 khi đã có đánh giá thấp hơn.';
  const need = r => Math.ceil(n * Math.max(0, T - r) / (500 - T));
  big.textContent = need(R).toLocaleString('vi-VN');
  note.textContent = `Do điểm hiển thị đã làm tròn, con số thực tế có thể từ ${need(Math.min(500, R + 5))} đến ${need(R - 5)}.`;
};
