const Licencias = {
  _editingId: null,

  init() {
    this.overlay = document.getElementById('licOverlay');
    this.form = document.getElementById('licForm');
    this.titleEl = document.getElementById('licFormTitle');
    this.submitBtn = document.getElementById('licFormSubmit');

    document.getElementById('btnNuevaLicencia').addEventListener('click', () => this.open());
    document.getElementById('licFormCancel').addEventListener('click', () => this.close());
    document.getElementById('licFormCancel2').addEventListener('click', () => this.close());
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });

    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this._save();
    });

    document.getElementById('filterTipo').addEventListener('change', () => this.render());
    document.getElementById('filterEstado').addEventListener('change', () => this.render());
    document.getElementById('filterTrabajador').addEventListener('change', () => this.render());
    document.getElementById('filterFechaDesde').addEventListener('change', () => this.render());
    document.getElementById('filterFechaHasta').addEventListener('change', () => this.render());
  },

  open(licencia) {
    this._editingId = licencia ? licencia.id : null;
    this.titleEl.textContent = licencia ? 'Editar Licencia' : 'Nueva Licencia Médica';
    this.submitBtn.textContent = licencia ? 'Guardar Cambios' : 'Crear Licencia';

    this._populateSelects();

    document.getElementById('licTrabajador').value = licencia ? licencia.idTrabajador : '';
    document.getElementById('licTipo').value = licencia ? licencia.tipo : 'comun';
    document.getElementById('licFolio').value = licencia ? licencia.folio : '';
    document.getElementById('licDiagnostico').value = licencia ? licencia.diagnostico : '';
    document.getElementById('licMedico').value = licencia ? licencia.medico : '';
    document.getElementById('licInstitucion').value = licencia ? licencia.institucion : 'publica';
    document.getElementById('licFechaInicio').value = licencia ? licencia.fechaInicio : '';
    document.getElementById('licFechaTermino').value = licencia ? licencia.fechaTermino : '';

    this.overlay.classList.add('modal-overlay--open');
    document.getElementById('licTrabajador').focus();
  },

  close() {
    this.overlay.classList.remove('modal-overlay--open');
    this._editingId = null;
    this.form.reset();
  },

  _populateSelects() {
    this._populateTrabajadores();
    this._populateTipos();
    this._populateFilterTrabajadores();
    this._populateFilterTipos();
  },

  _populateTrabajadores() {
    const select = document.getElementById('licTrabajador');
    const trabajadores = Store.getCollection('trabajadores');
    select.innerHTML = '<option value="">Seleccionar trabajador</option>';
    trabajadores.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = `${t.nombre}${t.documento ? ` (${t.documento})` : ''}`;
      select.appendChild(opt);
    });
  },

  _populateTipos() {
    const select = document.getElementById('licTipo');
    select.innerHTML = Models.TIPOS_LICENCIA.map((t) =>
      `<option value="${t.id}">${t.nombre}</option>`
    ).join('');
  },

  _populateFilterTrabajadores() {
    const select = document.getElementById('filterTrabajador');
    const trabajadores = Store.getCollection('trabajadores');
    const current = select.value;
    select.innerHTML = '<option value="">Todos los trabajadores</option>';
    trabajadores.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.nombre;
      select.appendChild(opt);
    });
    select.value = current;
  },

  _populateFilterTipos() {
    const select = document.getElementById('filterTipo');
    const current = select.value;
    select.innerHTML = '<option value="">Todos los tipos</option>';
    Models.TIPOS_LICENCIA.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.nombre;
      select.appendChild(opt);
    });
    select.value = current;
  },

  _save() {
    const idTrabajador = document.getElementById('licTrabajador').value;
    const tipo = document.getElementById('licTipo').value;
    const folio = document.getElementById('licFolio').value.trim();
    const diagnostico = document.getElementById('licDiagnostico').value.trim();
    const medico = document.getElementById('licMedico').value.trim();
    const institucion = document.getElementById('licInstitucion').value;
    const fechaInicio = document.getElementById('licFechaInicio').value;
    const fechaTermino = document.getElementById('licFechaTermino').value;

    if (!idTrabajador) { alert('Selecciona un trabajador.'); return; }
    if (!fechaInicio || !fechaTermino) { alert('Las fechas de inicio y término son obligatorias.'); return; }
    if (fechaTermino < fechaInicio) { alert('La fecha de término no puede ser anterior a la de inicio.'); return; }

    const diaCalculados = Utils.calcularDias(fechaInicio, fechaTermino);
    const tipoInfo = Models.TIPOS_LICENCIA.find((t) => t.id === tipo);

    if (this._editingId) {
      const hoy = Utils.getTodayISO();
      const estado = fechaTermino < hoy ? 'finalizada' : 'activa';
      Store.updateInCollection('licencias', this._editingId, {
        idTrabajador, tipo, folio, diagnostico, medico, institucion,
        fechaInicio, fechaTermino, dias: diaCalculados, estado,
      });
    } else {
      const data = Models.crearLicencia({
        idTrabajador, tipo, folio, diagnostico, medico, institucion,
        fechaInicio, fechaTermino,
      });
      Store.addToCollection('licencias', data);
    }

    this.close();
    document.dispatchEvent(new CustomEvent('data:change'));
  },

  render() {
    const container = document.getElementById('licenciasList');
    let licencias = Store.getCollection('licencias');
    const trabajadores = Store.getCollection('trabajadores');
    const trabMap = Object.fromEntries(trabajadores.map((t) => [t.id, t]));

    const filterTipo = document.getElementById('filterTipo').value;
    const filterEstado = document.getElementById('filterEstado').value;
    const filterTrab = document.getElementById('filterTrabajador').value;
    const filterDesde = document.getElementById('filterFechaDesde').value;
    const filterHasta = document.getElementById('filterFechaHasta').value;

    if (filterTipo) licencias = licencias.filter((l) => l.tipo === filterTipo);
    if (filterEstado) licencias = licencias.filter((l) => l.estado === filterEstado);
    if (filterTrab) licencias = licencias.filter((l) => l.idTrabajador === filterTrab);
    if (filterDesde) licencias = licencias.filter((l) => l.fechaInicio >= filterDesde);
    if (filterHasta) licencias = licencias.filter((l) => l.fechaTermino <= filterHasta);

    licencias.sort((a, b) => b.fechaCreacion.localeCompare(a.fechaCreacion));

    if (licencias.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state__icon">📋</div><div class="empty-state__text">No hay licencias registradas</div></div>';
      return;
    }

    container.innerHTML = `
      <table class="licencias-table">
        <thead>
          <tr>
            <th>Trabajador</th>
            <th>Tipo</th>
            <th>Inicio</th>
            <th>Término</th>
            <th>Días</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          ${licencias.map((l) => {
            const trab = trabMap[l.idTrabajador] || { nombre: '—', documento: '' };
            const tipoInfo = Models.TIPOS_LICENCIA.find((t) => t.id === l.tipo);
            const tipoNombre = tipoInfo ? tipoInfo.nombre : l.tipo;
            const alerts = Models.getAlertas(l);
            return `<tr>
              <td><strong>${Utils.escapeHtml(trab.nombre)}</strong></td>
              <td><span class="tipo-badge">${tipoNombre}</span></td>
              <td>${Utils.formatDateShort(l.fechaInicio)}</td>
              <td>${Utils.formatDateShort(l.fechaTermino)}</td>
              <td>${l.dias} ${alerts.length > 0 ? '<span title="' + Utils.escapeHtml(alerts[0]) + '" style="cursor:help;color:var(--color-danger)">⚠️</span>' : ''}</td>
              <td><span class="status-badge status-badge--${l.estado}">${l.estado === 'activa' ? 'Activa' : 'Finalizada'}</span></td>
              <td>
                <div style="display:flex;gap:var(--space-xs)">
                  <button class="btn btn--sm btn--secondary" data-lic-edit="${l.id}">✏️</button>
                  <button class="btn btn--sm btn--danger" data-lic-delete="${l.id}">🗑️</button>
                </div>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>`;

    container.querySelectorAll('[data-lic-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const l = Store.getById('licencias', btn.dataset.licEdit);
        if (l) this.open(l);
      });
    });
    container.querySelectorAll('[data-lic-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (confirm('¿Eliminar esta licencia médica?')) {
          Store.removeFromCollection('licencias', btn.dataset.licDelete);
          document.dispatchEvent(new CustomEvent('data:change'));
        }
      });
    });
  },
};
