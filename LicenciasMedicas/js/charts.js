const Charts = {
  renderDona(canvasId, data) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.parentElement.getBoundingClientRect();
    const size = Math.min(rect.width - 48, 300);
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const radius = Math.min(cx, cy) - 16;

    ctx.clearRect(0, 0, size, size);

    if (!data || data.length === 0 || data.every((d) => d.valor === 0)) {
      ctx.fillStyle = '#b2bec3';
      ctx.font = '14px ' + getComputedStyle(document.body).fontFamily;
      ctx.textAlign = 'center';
      ctx.fillText('Sin datos', cx, cy);
      return;
    }

    const total = data.reduce((sum, d) => sum + d.valor, 0);
    let startAngle = -Math.PI / 2;

    const colors = ['#0f3460', '#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22'];

    data.forEach((item, i) => {
      if (item.valor === 0) return;
      const sliceAngle = (item.valor / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startAngle, startAngle + sliceAngle);
      ctx.closePath();
      ctx.fillStyle = item.color || colors[i % colors.length];
      ctx.fill();
      startAngle += sliceAngle;
    });

    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--color-surface').trim() || '#ffffff';
    ctx.fill();

    ctx.fillStyle = '#2d3436';
    ctx.font = 'bold ' + (size * 0.07) + 'px ' + getComputedStyle(document.body).fontFamily;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(total, cx, cy - 8);
    ctx.font = (size * 0.045) + 'px ' + getComputedStyle(document.body).fontFamily;
    ctx.fillStyle = '#636e72';
    ctx.fillText('licencias', cx, cy + 14);

    this._renderLegend(canvas.parentElement, data, colors);
  },

  _renderLegend(container, data, colors) {
    let legendEl = container.querySelector('.chart-legend');
    if (!legendEl) {
      legendEl = document.createElement('div');
      legendEl.className = 'chart-legend';
      legendEl.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;justify-content:center';
      container.appendChild(legendEl);
    }
    legendEl.innerHTML = data
      .filter((d) => d.valor > 0)
      .map((d, i) =>
        `<span style="display:inline-flex;align-items:center;gap:4px;font-size:0.75rem;color:#636e72">
          <span style="width:10px;height:10px;border-radius:2px;background:${d.color || colors[i % colors.length]};display:inline-block"></span>
          ${Utils.escapeHtml(d.nombre)}: ${d.valor}
        </span>`
      )
      .join('');
  },

  destroy() {
    document.querySelectorAll('.chart-legend').forEach((el) => el.remove());
  },
};
