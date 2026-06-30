const Utils = {
  uuid() {
    return crypto.randomUUID
      ? crypto.randomUUID()
      : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0;
          return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
        });
  },

  getTodayISO() { return new Date().toISOString().split('T')[0]; },
  getNowISO() { return new Date().toISOString(); },

  formatDateShort(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit' });
  },

  formatDateLong(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });
  },

  calcularDias(inicio, termino) {
    const d1 = new Date(inicio + 'T00:00:00');
    const d2 = new Date(termino + 'T00:00:00');
    return Math.max(0, Math.round((d2 - d1) / 86400000) + 1);
  },

  getCurrentMonth() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  },

  getMonthName(monthStr) {
    const [y, m] = monthStr.split('-').map(Number);
    return new Date(y, m - 1).toLocaleDateString('es-CL', { month: 'long', year: 'numeric' });
  },

  getDiasEnMes(mes) {
    const [y, m] = mes.split('-').map(Number);
    return new Date(y, m, 0).getDate();
  },

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },
};
