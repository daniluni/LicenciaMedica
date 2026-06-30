const Dashboard = {
  init() {
    this.activeEl = document.getElementById('dashActivas');
    this.daysEl = document.getElementById('dashDias');
    this.totalEl = document.getElementById('dashTotal');
    this.avgEl = document.getElementById('dashAvg');
    this.activeListEl = document.getElementById('dashActivasList');
    this.alertsEl = document.getElementById('dashAlertas');
  },

  render() {
    const licencias = Store.getCollection('licencias');
    const trabajadores = Store.getCollection('trabajadores');
    const trabMap = Object.fromEntries(trabajadores.map((t) => [t.id, t]));
    const hoy = Utils.getTodayISO();
    const mes = Utils.getCurrentMonth();

    // Licencias activas HOY
    const activas = licencias.filter((l) => l.fechaInicio <= hoy && l.fechaTermino >= hoy);
    this.activeEl.textContent = activas.length;

    // Licencias del mes actual
    const delMes = licencias.filter((l) => l.fechaInicio.startsWith(mes) || l.fechaTermino.startsWith(mes));
    const diasPerdidos = delMes.reduce((sum, l) => {
      const inicio = l.fechaInicio;
      const termino = l.fechaTermino;
      if (termino < mes + '-01' || inicio > mes + '-31') return sum;
      const mesInicio = inicio.startsWith(mes) ? inicio : mes + '-01';
      const mesTermino = termino.startsWith(mes) ? termino : mes + '-' + String(Utils.getDiasEnMes(mes)).padStart(2, '0');
      return sum + Utils.calcularDias(
        mesInicio > inicio ? mesInicio : inicio,
        mesTermino < termino ? mesTermino : termino
      );
    }, 0);

    this.daysEl.textContent = diasPerdidos;
    this.totalEl.textContent = delMes.length;

    const avgDias = delMes.length > 0
      ? Math.round(delMes.reduce((s, l) => s + l.dias, 0) / delMes.length)
      : 0;
    this.avgEl.textContent = avgDias;

    // Alertas
    this._renderAlertas(licencias);

    // Licencias activas hoy
    this._renderActivas(activas, trabMap);

    // Gráfico dona
    this._renderChart(delMes);
  },

  _renderAlertas(licencias) {
    const alerts = [];
    licencias.forEach((l) => {
      Models.getAlertas(l).forEach((a) => {
        const trab = Store.getById('trabajadores', l.idTrabajador);
        alerts.push({ nombre: trab ? trab.nombre : '—', alerta: a });
      });
    });

    if (alerts.length === 0) {
      this.alertsEl.innerHTML = '<div class="alert-banner alert-banner--info">✅ No hay alertas. Todas las licencias están dentro de los rangos típicos.</div>';
      return;
    }

    this.alertsEl.innerHTML = alerts.slice(0, 5).map((a) =>
      `<div class="alert-banner alert-banner--warn">⚠️ <strong>${Utils.escapeHtml(a.nombre)}</strong>: ${Utils.escapeHtml(a.alerta)}</div>`
    ).join('');
    if (alerts.length > 5) {
      this.alertsEl.innerHTML += `<div class="alert-banner alert-banner--info">... y ${alerts.length - 5} alerta(s) más</div>`;
    }
  },

  _renderActivas(activas, trabMap) {
    if (activas.length === 0) {
      this.activeListEl.innerHTML = '<div style="color:var(--color-text-secondary);text-align:center;padding:var(--space-xl)">No hay licencias activas hoy</div>';
      return;
    }

    this.activeListEl.innerHTML = activas.map((l) => {
      const trab = trabMap[l.idTrabajador] || { nombre: '—' };
      const tipoInfo = Models.TIPOS_LICENCIA.find((t) => t.id === l.tipo);
      const restantes = Utils.calcularDias(Utils.getTodayISO(), l.fechaTermino);
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:var(--space-sm) 0;border-bottom:1px solid var(--color-border)">
          <div>
            <strong>${Utils.escapeHtml(trab.nombre)}</strong>
            <div style="font-size:var(--font-size-sm);color:var(--color-text-secondary)">${tipoInfo ? tipoInfo.nombre : l.tipo}</div>
          </div>
          <div style="text-align:right">
            <div style="font-weight:700;color:var(--color-danger)">${restantes} día${restantes !== 1 ? 's' : ''}</div>
            <div style="font-size:var(--font-size-sm);color:var(--color-text-secondary)">restantes</div>
          </div>
        </div>
      `;
    }).join('');
  },

  _renderChart(licenciasDelMes) {
    const counts = {};
    const colormap = {
      comun: '#0f3460',
      'accidente-trabajo': '#3498db',
      'enfermedad-profesional': '#2ecc71',
      prenatal: '#e74c3c',
      posparto: '#f39c12',
      'hijo-menor': '#9b59b6',
      otro: '#95a5a6',
    };

    licenciasDelMes.forEach((l) => {
      counts[l.tipo] = (counts[l.tipo] || 0) + 1;
    });

    const data = Object.entries(counts).map(([id, valor]) => {
      const tipoInfo = Models.TIPOS_LICENCIA.find((t) => t.id === id);
      return {
        nombre: tipoInfo ? tipoInfo.nombre : id,
        valor,
        color: colormap[id] || '#95a5a6',
      };
    });

    Charts.renderDona('donaChart', data);
  },
};
