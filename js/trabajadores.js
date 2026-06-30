const Trabajadores = {
  _editingId: null,

  init() {
    this.overlay = document.getElementById('trabOverlay');
    this.form = document.getElementById('trabForm');
    this.titleEl = document.getElementById('trabFormTitle');
    this.submitBtn = document.getElementById('trabFormSubmit');

    document.getElementById('btnNuevoTrabajador').addEventListener('click', () => this.open());
    document.getElementById('trabFormCancel').addEventListener('click', () => this.close());
    document.getElementById('trabFormCancel2').addEventListener('click', () => this.close());
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });

    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this._save();
    });
  },

  open(trabajador) {
    this._editingId = trabajador ? trabajador.id : null;
    this.titleEl.textContent = trabajador ? 'Editar Trabajador' : 'Nuevo Trabajador';
    this.submitBtn.textContent = trabajador ? 'Guardar' : 'Agregar';

    document.getElementById('trabDocumento').value = trabajador ? trabajador.documento : '';
    document.getElementById('trabNombre').value = trabajador ? trabajador.nombre : '';
    document.getElementById('trabDepartamento').value = trabajador ? trabajador.departamento : '';

    this.overlay.classList.add('modal-overlay--open');
    document.getElementById('trabNombre').focus();
  },

  close() {
    this.overlay.classList.remove('modal-overlay--open');
    this._editingId = null;
    this.form.reset();
  },

  _save() {
    const documento = document.getElementById('trabDocumento').value.trim();
    const nombre = document.getElementById('trabNombre').value.trim();
    const departamento = document.getElementById('trabDepartamento').value.trim();

    if (!nombre) { alert('El nombre es obligatorio.'); return; }

    if (this._editingId) {
      Store.updateInCollection('trabajadores', this._editingId, { documento, nombre, departamento });
    } else {
      Store.addToCollection('trabajadores', Models.crearTrabajador({ documento, nombre, departamento }));
    }

    this.close();
    document.dispatchEvent(new CustomEvent('data:change'));
  },

  render() {
    const container = document.getElementById('trabajadoresList');
    const trabajadores = Store.getCollection('trabajadores');

    if (trabajadores.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state__icon">👤</div><div class="empty-state__text">No hay trabajadores registrados</div></div>';
      return;
    }

    container.innerHTML = trabajadores.map((t) => `
      <div class="config-item">
        <div class="config-item__info">
          <div class="config-item__name">${Utils.escapeHtml(t.nombre)}</div>
          <div class="config-item__meta">${Utils.escapeHtml(t.documento || 'Sin RUT')} · ${Utils.escapeHtml(t.departamento || 'Sin depto.')}</div>
        </div>
        <div class="config-item__actions">
          <button class="btn btn--sm btn--secondary" data-trab-edit="${t.id}">Editar</button>
          <button class="btn btn--sm btn--danger" data-trab-delete="${t.id}">Eliminar</button>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('[data-trab-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = Store.getById('trabajadores', btn.dataset.trabEdit);
        if (t) this.open(t);
      });
    });
    container.querySelectorAll('[data-trab-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (confirm('¿Eliminar este trabajador? Las licencias asociadas quedarán huérfanas.')) {
          Store.removeFromCollection('trabajadores', btn.dataset.trabDelete);
          document.dispatchEvent(new CustomEvent('data:change'));
        }
      });
    });
  },
};
