const Models = {
  TIPOS_LICENCIA: [
    { id: 'comun', nombre: 'Enfermedad Común', diasTipico: 30 },
    { id: 'accidente-trabajo', nombre: 'Accidente del Trabajo', diasTipico: 90 },
    { id: 'enfermedad-profesional', nombre: 'Enfermedad Profesional', diasTipico: 90 },
    { id: 'prenatal', nombre: 'Prenatal', diasTipico: 45 },
    { id: 'posparto', nombre: 'Posparto', diasTipico: 90 },
    { id: 'hijo-menor', nombre: 'Hijo Menor Grave', diasTipico: 30 },
    { id: 'otro', nombre: 'Otro', diasTipico: 30 },
  ],

  PRESET_TRABAJADORES: [
    { documento: '11.111.111-1', nombre: 'Sofía Muñoz', departamento: 'Ventas' },
    { documento: '22.222.222-2', nombre: 'Benjamín Soto', departamento: 'TI' },
    { documento: '33.333.333-3', nombre: 'Valentina Rojas', departamento: 'RRHH' },
    { documento: '44.444.444-4', nombre: 'Mateo González', departamento: 'Operaciones' },
    { documento: '55.555.555-5', nombre: 'Isabella Pérez', departamento: 'TI' },
    { documento: '66.666.666-6', nombre: 'Sebastián López', departamento: 'Ventas' },
  ],

  PRESET_LICENCIAS: [
    { tipo: 'comun', folio: 'LIC-2026-001', diagnostico: 'Infección respiratoria aguda', medico: 'Dr. Martínez', institucion: 'publica', idTrabajadorIdx: 0, fechaInicio: '2026-06-15', fechaTermino: '2026-07-05' },
    { tipo: 'prenatal', folio: 'LIC-2026-002', diagnostico: 'Control prenatal rutina', medico: 'Dra. Muñoz', institucion: 'publica', idTrabajadorIdx: 2, fechaInicio: '2026-05-15', fechaTermino: '2026-06-29' },
    { tipo: 'comun', folio: 'LIC-2026-003', diagnostico: 'Lumbago agudo', medico: 'Dr. Pérez', institucion: 'privada', idTrabajadorIdx: 1, fechaInicio: '2026-05-01', fechaTermino: '2026-05-16' },
    { tipo: 'accidente-trabajo', folio: 'LIC-2026-004', diagnostico: 'Fractura muñeca derecha', medico: 'Dr. González', institucion: 'publica', idTrabajadorIdx: 3, fechaInicio: '2026-03-01', fechaTermino: '2026-03-31' },
    { tipo: 'hijo-menor', folio: 'LIC-2026-005', diagnostico: 'Hospitalización hijo menor', medico: 'Dra. Soto', institucion: 'publica', idTrabajadorIdx: 4, fechaInicio: '2026-04-10', fechaTermino: '2026-04-30' },
    { tipo: 'enfermedad-profesional', folio: 'LIC-2026-006', diagnostico: 'Síndrome túnel carpiano', medico: 'Dr. Vega', institucion: 'publica', idTrabajadorIdx: 5, fechaInicio: '2026-02-01', fechaTermino: '2026-04-02' },
  ],

  initDefaults() {
    if (!Store.get('trabajadores')) {
      Store.set('trabajadores', this.PRESET_TRABAJADORES.map((t) => this.crearTrabajador(t)));
    }
    if (!Store.get('licencias')) {
      const trabajadores = Store.getCollection('trabajadores');
      const licencias = this.PRESET_LICENCIAS.map((l) => this.crearLicencia({
        ...l,
        idTrabajador: (trabajadores[l.idTrabajadorIdx] || {}).id || '',
      }));
      Store.set('licencias', licencias);
    }
  },

  crearTrabajador(data) {
    return {
      id: Utils.uuid(),
      documento: (data.documento || '').trim(),
      nombre: data.nombre.trim(),
      departamento: (data.departamento || '').trim(),
      fechaCreacion: Utils.getNowISO(),
    };
  },

  crearLicencia(data) {
    const inicio = data.fechaInicio;
    const termino = data.fechaTermino;
    const dias = Utils.calcularDias(inicio, termino);
    const hoy = Utils.getTodayISO();
    const estado = termino < hoy ? 'finalizada' : 'activa';

    return {
      id: Utils.uuid(),
      idTrabajador: data.idTrabajador,
      tipo: data.tipo,
      folio: (data.folio || '').trim(),
      diagnostico: (data.diagnostico || '').trim(),
      medico: (data.medico || '').trim(),
      institucion: data.institucion || 'publica',
      fechaInicio: inicio,
      fechaTermino: termino,
      dias,
      estado,
      fechaCreacion: Utils.getNowISO(),
    };
  },

  getAlertas(licencia) {
    const tipoInfo = this.TIPOS_LICENCIA.find((t) => t.id === licencia.tipo);
    if (!tipoInfo) return [];
    const alerts = [];
    if (licencia.dias > tipoInfo.diasTipico) {
      alerts.push(`Supera los ${tipoInfo.diasTipico} días típicos para "${tipoInfo.nombre}". Requiere evaluación COMPIN.`);
    }
    if (licencia.tipo === 'prenatal' && licencia.dias !== 45) {
      alerts.push('La licencia prenatal en Chile tiene una duración fija de 45 días.');
    }
    if (licencia.tipo === 'posparto' && licencia.dias !== 90) {
      alerts.push('La licencia posparto en Chile tiene una duración fija de 90 días.');
    }
    return alerts;
  },
};
