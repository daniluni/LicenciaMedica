# LicenciasMedicas — Documento de Planeación

## 1. Descripción

Aplicación web SPA para el registro y control de licencias médicas laborales conforme a la legislación chilena. Permite administrar trabajadores, registrar licencias con sus datos médicos, visualizar dashboard ejecutivo con resumen del mes y alertas de validación básica. Los datos sensibles de salud se almacenan exclusivamente en localStorage del equipo del usuario, en cumplimiento con la nueva Ley de Protección de Datos Personales.

## 2. Estructura del proyecto

```
/LicenciasMedicas/
  index.html          # Shell SPA
  plan.md             # Documento de planeación
  css/
    reset.css         # Normalización de estilos
    variables.css     # CSS custom properties
    layout.css        # Header, tabs, dashboard grid, tabla
    components.css    # Botones, cards, modales, formularios, badges
    responsive.css    # Media queries, dark mode, print
  js/
    app.js            # Inicialización, navegación, eventos globales
    store.js          # Capa de persistencia (localStorage)
    models.js         # Fábricas de datos, tipos de licencia, validaciones
    utils.js          # UUID, formato fechas, cálculo de días
    charts.js         # Gráfico dona con Canvas API
    dashboard.js      # Resumen ejecutivo: cards, alertas, licencias activas, gráfico
    licencias.js      # CRUD + listado + filtros de licencias médicas
    trabajadores.js   # CRUD de trabajadores
```

## 3. Modelo de datos

### Trabajador (`localStorage.trabajadores`)
```json
{
  "id": "uuid",
  "documento": "RUT (12.345.678-9)",
  "nombre": "string",
  "departamento": "string",
  "fechaCreacion": "ISO 8601"
}
```

### Licencia Médica (`localStorage.licencias`)
```json
{
  "id": "uuid",
  "idTrabajador": "uuid",
  "tipo": "comun | accidente-trabajo | enfermedad-profesional | prenatal | posparto | hijo-menor | otro",
  "folio": "string (número de documento)",
  "diagnostico": "string (max 300)",
  "medico": "string (médico tratante)",
  "institucion": "publica | privada",
  "fechaInicio": "YYYY-MM-DD",
  "fechaTermino": "YYYY-MM-DD",
  "dias": "number (calculado)",
  "estado": "activa | finalizada",
  "fechaCreacion": "ISO 8601"
}
```

## 4. Tipos de licencia y validaciones

| Tipo | Días típicos | Validación |
|------|-------------|------------|
| Enfermedad Común | 30 | >30 → alerta COMPIN |
| Accidente del Trabajo | 90 | >90 → alerta COMPIN |
| Enfermedad Profesional | 90 | >90 → alerta COMPIN |
| Prenatal | 45 | ≠45 → alerta días fijos |
| Posparto | 90 | ≠90 → alerta días fijos |
| Hijo Menor Grave | 30 | >30 → alerta |
| Otro | 30 | >30 → alerta |

## 5. Funcionalidades (Historias de Usuario)

| ID | Historia |
|----|----------|
| HU01 | Como admin, quiero registrar trabajadores con documento (RUT), nombre y departamento |
| HU02 | Como admin, quiero registrar licencias médicas con tipo, fechas, diagnóstico, médico tratante, folio e institución (FONASA/ISAPRE) |
| HU03 | Como admin, quiero ver en el dashboard las licencias activas hoy, días perdidos del mes, total de licencias y duración promedio |
| HU04 | Como admin, quiero ver un gráfico dona con la distribución de licencias por tipo en el mes |
| HU05 | Como admin, quiero ver la lista de trabajadores con licencia activa y los días restantes |
| HU06 | Como admin, quiero ver alertas cuando una licencia excede los días típicos según su tipo |
| HU07 | Como admin, quiero filtrar licencias por tipo, estado, trabajador y rango de fechas |
| HU08 | Como admin, quiero editar y eliminar licencias y trabajadores |
| HU09 | Los datos persisten en localStorage (privacidad: datos de salud nunca salen del equipo) |
| HU10 | Interfaz responsive adaptable a cualquier dispositivo |

## 6. Vistas

**Dashboard (Resumen Ejecutivo)**
- 4 cards: Activas hoy · Días perdidos del mes · Total licencias mes · Duración promedio
- Alertas de validación (días fuera de rango típico)
- Gráfico dona: Distribución por tipo de licencia
- Lista: Licencias activas hoy con días restantes

**Licencias**
- Tabla completa con filtros (tipo, estado, trabajador, fechas)
- Modal de creación/edición con todos los campos

**Trabajadores** (modal desde header)
- CRUD con modal: documento (RUT), nombre, departamento

## 7. Privacidad de datos

Todos los datos, incluyendo diagnósticos médicos (datos sensibles según Ley 19.628 y nueva Ley de Protección de Datos), se almacenan exclusivamente en localStorage del navegador del usuario. No se realiza ninguna transmisión a servidores externos.

## 8. Diseño UI

- Paleta: Header `#1a1a2e`, fondo `#f0f2f5`, accent `#0f3460`
- Cards de resumen con borde izquierdo de colores
- Badges de estado (activa = verde, finalizada = gris)
- Alertas visibles con íconos de advertencia
- Responsive y dark mode
