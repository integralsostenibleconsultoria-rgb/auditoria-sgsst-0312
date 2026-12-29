// ============================================================================
// Datos base del SG-SST Colombia (Decreto 1072 de 2015 y Resolución 0312 de 2019)
// ============================================================================

(function () {
const PHVA_META = {
  Planear: {
    label: 'Planear',
    weight: 25,
    color: '#0f766e',
    bg: '#ccfbf1',
    short: 'Diagnóstico, política, recursos, matriz y plan anual.',
    description:
      'Establece la base del SG-SST: quién responde, qué presupuesto hay, la política firmada, la identificación inicial de prioridades y el Plan Anual de Trabajo.'
  },
  Hacer: {
    label: 'Hacer',
    weight: 60,
    color: '#0369a1',
    bg: '#e0f2fe',
    short: 'Salud laboral, control de peligros, EPP y emergencias.',
    description:
      'Es la ejecución diaria del sistema: exámenes médicos, capacitaciones, matriz de peligros y riesgos, controles operativos, entrega de EPP y plan de emergencias.'
  },
  Verificar: {
    label: 'Verificar',
    weight: 5,
    color: '#7c3aed',
    bg: '#ede9fe',
    short: 'Indicadores, auditoría anual y revisión por la dirección.',
    description:
      'Mide si lo planeado y ejecutado funciona: indicadores de estructura, proceso y resultado, auditoría interna anual y revisión por la alta dirección.'
  },
  Actuar: {
    label: 'Actuar',
    weight: 10,
    color: '#c2410c',
    bg: '#ffedd5',
    short: 'Acciones correctivas, preventivas y plan de mejora.',
    description:
      'Cierra brechas: convierte cada hallazgo, accidente o recomendación de auditoría en acciones correctivas y preventivas con responsable y fecha de cierre.'
  }
};

// 60 Estándares Mínimos exactos de la Resolución 0312 de 2019 (suma = 100.0%)
// groups: indica en qué perfiles aplica (7, 21, 60)
const STANDARDS_0312 = [
  // ================= PLANEAR (25%) =================
  // I. Recursos (10%)
  {
    id: '1.1.1',
    cycle: 'Planear',
    section: 'I. Recursos',
    title: 'Responsable del Sistema de Gestión de SST',
    weight: 0.5,
    groups: [7, 21, 60],
    guide: 'Designar por escrito a la persona que diseña/implementa el SG-SST según el perfil exigido por la norma.',
    docHint: 'Acta o carta de designación + hoja de vida / licencia SST / curso 50h.'
  },
  {
    id: '1.1.2',
    cycle: 'Planear',
    section: 'I. Recursos',
    title: 'Responsabilidades en el SG-SST',
    weight: 0.5,
    groups: [60],
    guide: 'Asignar y comunicar responsabilidades específicas en SST a todos los niveles de la empresa.',
    docHint: 'Manual de funciones o matriz de responsabilidades SST firmada.'
  },
  {
    id: '1.1.3',
    cycle: 'Planear',
    section: 'I. Recursos',
    title: 'Asignación de recursos para el SG-SST',
    weight: 0.5,
    groups: [21, 60],
    guide: 'Definir presupuesto anual y recursos humanos, técnicos y financieros para ejecutar el SG-SST.',
    docHint: 'Presupuesto anual de SST aprobado por la gerencia.'
  },
  {
    id: '1.1.4',
    cycle: 'Planear',
    section: 'I. Recursos',
    title: 'Afiliación al Sistema General de Riesgos Laborales',
    weight: 0.5,
    groups: [7, 21, 60],
    guide: 'Todos los trabajadores y contratistas deben estar afiliados y al día en salud, pensión y ARL.',
    docHint: 'Planillas PILA de los últimos meses y soportes de afiliación ARL.'
  },
  {
    id: '1.1.5',
    cycle: 'Planear',
    section: 'I. Recursos',
    title: 'Pago de pensión trabajadores de alto riesgo',
    weight: 0.5,
    groups: [60],
    guide: 'Si hay trabajadores en actividades de alto riesgo (Decreto 2090/2003), cotizar pensión especial. Si no aplica, justificar.',
    docHint: 'Listado de cargos y validación de actividades de alto riesgo (o justificación N/A).'
  },
  {
    id: '1.1.6',
    cycle: 'Planear',
    section: 'I. Recursos',
    title: 'Conformación y funcionamiento del COPASST o Vigía SST',
    weight: 0.5,
    groups: [21, 60],
    guide: 'Menos de 10 trabajadores: Vigía SST. 10 o más: COPASST elegido por votación con actas mensuales.',
    docHint: 'Acta de conformación/elección de COPASST o Vigía + actas de reunión.'
  },
  {
    id: '1.1.7',
    cycle: 'Planear',
    section: 'I. Recursos',
    title: 'Capacitación a integrantes del COPASST / Vigía',
    weight: 0.5,
    groups: [60],
    guide: 'Capacitar a los miembros del COPASST o Vigía en sus funciones (inspecciones, investigación AT).',
    docHint: 'Registros de asistencia y certificados de capacitación al COPASST.'
  },
  {
    id: '1.1.8',
    cycle: 'Planear',
    section: 'I. Recursos',
    title: 'Conformación Comité de Convivencia Laboral (CCL)',
    weight: 0.5,
    groups: [21, 60],
    guide: 'Conformar el CCL para prevenir el acoso laboral y reunirse trimestralmente con actas.',
    docHint: 'Acta de conformación del CCL + actas de reuniones trimestrales.'
  },
  {
    id: '1.2.1',
    cycle: 'Planear',
    section: 'I. Recursos',
    title: 'Programa de capacitación en promoción y prevención (PyP)',
    weight: 2.0,
    groups: [7, 21, 60],
    guide: 'Cronograma anual de capacitaciones enfocado en los peligros prioritarios de la empresa.',
    docHint: 'Cronograma de capacitación + listados de asistencia y evaluaciones.'
  },
  {
    id: '1.2.2',
    cycle: 'Planear',
    section: 'I. Recursos',
    title: 'Inducción y reinducción en SG-SST',
    weight: 2.0,
    groups: [60],
    guide: 'Todo trabajador nuevo (y anualmente en reinducción) debe conocer política, peligros y normas SST.',
    docHint: 'Registros firmados de inducción y reinducción SST.'
  },
  {
    id: '1.2.3',
    cycle: 'Planear',
    section: 'I. Recursos',
    title: 'Curso virtual de 50 horas (o actualización 20h) en SG-SST',
    weight: 2.0,
    groups: [60],
    guide: 'El responsable del SG-SST debe contar con certificado vigente del curso virtual de 50h (o 20h de actualización).',
    docHint: 'Certificado oficial del SENA o ARL del curso de 50h / 20h.'
  },
  // II. Gestión Integral del SG-SST (15%)
  {
    id: '2.1.1',
    cycle: 'Planear',
    section: 'II. Gestión Integral',
    title: 'Política del SG-SST firmada, fechada y comunicada',
    weight: 1.0,
    groups: [21, 60],
    guide: 'Documento escrito, fechado y firmado por el representante legal, revisado anualmente y divulgado.',
    docHint: 'Política de SST firmada + registro de divulgación (puedes generarla y firmarla aquí).'
  },
  {
    id: '2.2.1',
    cycle: 'Planear',
    section: 'II. Gestión Integral',
    title: 'Objetivos del SG-SST definidos, medibles y compatibles',
    weight: 1.0,
    groups: [60],
    guide: 'Objetivos claros, cuantificables, con metas definidas y coherentes con la política y el plan anual.',
    docHint: 'Documento de objetivos SST y matriz de seguimiento.'
  },
  {
    id: '2.3.1',
    cycle: 'Planear',
    section: 'II. Gestión Integral',
    title: 'Evaluación inicial e identificación de prioridades',
    weight: 1.0,
    groups: [60],
    guide: 'Diagnóstico inicial del cumplimiento de estándares mínimos para priorizar las acciones del año.',
    docHint: 'Informe de evaluación inicial (esta auditoría genera el soporte).'
  },
  {
    id: '2.4.1',
    cycle: 'Planear',
    section: 'II. Gestión Integral',
    title: 'Plan Anual de Trabajo firmado',
    weight: 2.0,
    groups: [7, 21, 60],
    guide: 'Plan con metas, responsabilidades, recursos y cronograma de actividades, firmado por empleador y responsable SST.',
    docHint: 'Plan Anual de Trabajo firmado (disponible en el módulo Documentos).'
  },
  {
    id: '2.5.1',
    cycle: 'Planear',
    section: 'II. Gestión Integral',
    title: 'Archivo y retención documental del SG-SST',
    weight: 2.0,
    groups: [21, 60],
    guide: 'Sistema ordenado para conservar soportes del SG-SST (algunos documentos se guardan mínimo 20 años).',
    docHint: 'Listado maestro de documentos y tabla de retención documental.'
  },
  {
    id: '2.6.1',
    cycle: 'Planear',
    section: 'II. Gestión Integral',
    title: 'Rendición anual sobre el desempeño del SG-SST',
    weight: 1.0,
    groups: [60],
    guide: 'Quienes tienen responsabilidades en el SG-SST rinden cuentas al menos una vez al año.',
    docHint: 'Actas o informes de rendición de cuentas SST.'
  },
  {
    id: '2.7.1',
    cycle: 'Planear',
    section: 'II. Gestión Integral',
    title: 'Matriz legal actualizada',
    weight: 2.0,
    groups: [60],
    guide: 'Compilación de normas de SST aplicables al sector de la empresa, actualizada cuando salen nuevas leyes.',
    docHint: 'Matriz de requisitos legales actualizada.'
  },
  {
    id: '2.8.1',
    cycle: 'Planear',
    section: 'II. Gestión Integral',
    title: 'Mecanismos de comunicación y autorreporte SST',
    weight: 1.0,
    groups: [60],
    guide: 'Canales claros para recibir reportes de condiciones inseguras, sugerencias y comunicaciones de la ARL.',
    docHint: 'Procedimiento o formatos de reporte de actos/condiciones inseguras.'
  },
  {
    id: '2.9.1',
    cycle: 'Planear',
    section: 'II. Gestión Integral',
    title: 'Adquisición de productos y servicios con requisitos SST',
    weight: 1.0,
    groups: [60],
    guide: 'Incluir criterios de seguridad y salud al comprar equipos, químicos, herramientas o EPP.',
    docHint: 'Procedimiento de compras con requisitos SST.'
  },
  {
    id: '2.10.1',
    cycle: 'Planear',
    section: 'II. Gestión Integral',
    title: 'Evaluación y selección de proveedores y contratistas',
    weight: 2.0,
    groups: [60],
    guide: 'Verificar afiliación a seguridad social y cumplimiento de SST de contratistas antes y durante el servicio.',
    docHint: 'Manual/guía de contratistas y soportes de verificación.'
  },
  {
    id: '2.11.1',
    cycle: 'Planear',
    section: 'II. Gestión Integral',
    title: 'Gestión del cambio (cambios internos y externos)',
    weight: 1.0,
    groups: [60],
    guide: 'Evaluar el impacto en SST antes de introducir nuevos equipos, procesos, sedes o cambios legales.',
    docHint: 'Procedimiento y formato de gestión del cambio.'
  },

  // ================= HACER (60%) =================
  // III. Gestión de la Salud (20%)
  {
    id: '3.1.1',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Descripción sociodemográfica y diagnóstico de condiciones de salud',
    weight: 1.0,
    groups: [21, 60],
    guide: 'Perfil sociodemográfico de trabajadores y diagnóstico de salud emitido por el proveedor de exámenes médicos.',
    docHint: 'Encuesta sociodemográfica + informe de condiciones de salud.'
  },
  {
    id: '3.1.2',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Actividades de medicina del trabajo y prevención/promoción',
    weight: 1.0,
    groups: [21, 60],
    guide: 'Ejecutar pausas activas, campañas de salud, vigilancia epidemiológica según el diagnóstico de salud.',
    docHint: 'Cronograma y evidencias de actividades de PyP en salud.'
  },
  {
    id: '3.1.3',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Información al médico de los perfiles de cargo',
    weight: 1.0,
    groups: [60],
    guide: 'Entregar al médico ocupacional los perfiles de cargo y peligros expuestos antes de los exámenes.',
    docHint: 'Soporte de envío de profesiograma y perfiles de cargo a la IPS.'
  },
  {
    id: '3.1.4',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Realización de evaluaciones médicas ocupacionales',
    weight: 1.0,
    groups: [7, 21, 60],
    guide: 'Practicar exámenes médicos de ingreso, periódicos y de egreso según profesiograma y frecuencia definida.',
    docHint: 'Certificados de aptitud médica ocupacional (sin diagnóstico confidencial).'
  },
  {
    id: '3.1.5',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Custodia de historias clínicas ocupacionales',
    weight: 1.0,
    groups: [60],
    guide: 'La historia clínica la custodia exclusivamente la IPS o médico ocupacional, nunca el empleador.',
    docHint: 'Certificado o contrato con la IPS indicando custodia de historias clínicas.'
  },
  {
    id: '3.1.6',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Restricciones y recomendaciones médico-laborales',
    weight: 1.0,
    groups: [21, 60],
    guide: 'Cumplir y hacer seguimiento a recomendaciones emitidas por médico ocupacional, EPS o ARL.',
    docHint: 'Actas de seguimiento a recomendaciones médicas y reubicación si aplica.'
  },
  {
    id: '3.1.7',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Estilos de vida y entornos saludables',
    weight: 1.0,
    groups: [60],
    guide: 'Campañas de prevención de tabaquismo, alcoholismo, farmacodependencia y hábitos saludables.',
    docHint: 'Política de prevención de alcohol/drogas y soportes de campañas.'
  },
  {
    id: '3.1.8',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Agua potable, servicios sanitarios y disposición de basuras',
    weight: 1.0,
    groups: [60],
    guide: 'Garantizar acceso a agua potable, baños adecuados, limpios y manejo higiénico de basuras.',
    docHint: 'Registros de inspección de saneamiento básico y limpieza.'
  },
  {
    id: '3.1.9',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Eliminación adecuada de residuos sólidos, líquidos o gaseosos',
    weight: 1.0,
    groups: [60],
    guide: 'Disponer correctamente residuos ordinarios y peligrosos evitando riesgos a trabajadores y entorno.',
    docHint: 'Plan de manejo de residuos y certificados de disposición final.'
  },
  {
    id: '3.2.1',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Reporte de accidentes de trabajo y enfermedades laborales',
    weight: 2.0,
    groups: [21, 60],
    guide: 'Reportar a ARL y EPS dentro de los 2 días hábiles siguientes (FURAT/FUREL), y a MinTrabajo si es grave/mortal.',
    docHint: 'Copias de FURAT/FUREL o registro de cero accidentalidad.'
  },
  {
    id: '3.2.2',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Investigación de incidentes, accidentes y enfermedades laborales',
    weight: 2.0,
    groups: [21, 60],
    guide: 'Investigar todo incidente y accidente dentro de los 15 días siguientes con equipo investigador y COPASST.',
    docHint: 'Informes de investigación de incidentes/AT y plan de acción.'
  },
  {
    id: '3.2.3',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Registro y análisis estadístico de AT y EL',
    weight: 1.0,
    groups: [60],
    guide: 'Llevar registro estadístico anual de accidentalidad y enfermedades para analizar tendencias.',
    docHint: 'Matriz estadística de accidentalidad y análisis de tendencias.'
  },
  {
    id: '3.3.1',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Medición de frecuencia de la accidentalidad',
    weight: 1.0,
    groups: [60],
    guide: 'Calcular mensualmente: (N.º accidentes de trabajo / N.º trabajadores) × 100.',
    docHint: 'Ficha de indicador de frecuencia (disponible en pestaña Indicadores).'
  },
  {
    id: '3.3.2',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Medición de severidad de la accidentalidad',
    weight: 1.0,
    groups: [60],
    guide: 'Calcular mensualmente: ((Días incapacidad + días cargados) / N.º trabajadores) × 100.',
    docHint: 'Ficha de indicador de severidad (disponible en pestaña Indicadores).'
  },
  {
    id: '3.3.3',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Medición de proporción de accidentes de trabajo mortales',
    weight: 1.0,
    groups: [60],
    guide: 'Calcular anualmente: (N.º accidentes mortales / Total accidentes del año) × 100.',
    docHint: 'Ficha de indicador de mortalidad AT.'
  },
  {
    id: '3.3.4',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Medición de prevalencia de enfermedad laboral',
    weight: 1.0,
    groups: [60],
    guide: 'Calcular anualmente: (Casos nuevos + antiguos de EL / Promedio trabajadores) × 100.000.',
    docHint: 'Ficha de indicador de prevalencia EL.'
  },
  {
    id: '3.3.5',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Medición de incidencia de enfermedad laboral',
    weight: 1.0,
    groups: [60],
    guide: 'Calcular anualmente: (Casos nuevos de EL / Promedio trabajadores) × 100.000.',
    docHint: 'Ficha de indicador de incidencia EL.'
  },
  {
    id: '3.3.6',
    cycle: 'Hacer',
    section: 'III. Gestión de la Salud',
    title: 'Medición del ausentismo por causa médica',
    weight: 1.0,
    groups: [60],
    guide: 'Calcular mensualmente: (Días de ausencia por incapacidad médica / Días programados) × 100.',
    docHint: 'Ficha de indicador de ausentismo (disponible en pestaña Indicadores).'
  },
  // IV. Gestión de Peligros y Riesgos (30%)
  {
    id: '4.1.1',
    cycle: 'Hacer',
    section: 'IV. Peligros y Riesgos',
    title: 'Metodología de identificación de peligros y valoración de riesgos (IPEVR)',
    weight: 4.0,
    groups: [7, 21, 60],
    guide: 'Aplicar una metodología sistemática (ej. GTC 45) cubriendo todos los procesos, cargos y actividades.',
    docHint: 'Matriz IPEVR actualizada (puedes gestionarla en pestaña Matriz).'
  },
  {
    id: '4.1.2',
    cycle: 'Hacer',
    section: 'IV. Peligros y Riesgos',
    title: 'Identificación de peligros con participación de todos los niveles',
    weight: 4.0,
    groups: [60],
    guide: 'Involucrar a los trabajadores en la identificación de peligros y actualizar mínimo una vez al año.',
    docHint: 'Registros de participación de trabajadores en actualización IPEVR.'
  },
  {
    id: '4.1.3',
    cycle: 'Hacer',
    section: 'IV. Peligros y Riesgos',
    title: 'Identificación de sustancias carcinógenas o con toxicidad aguda',
    weight: 3.0,
    groups: [60],
    guide: 'Identificar si se manejan químicos peligrosos (IARC / SGA) y priorizar controles. Justificar N/A si no aplica.',
    docHint: 'Inventario de sustancias químicas y fichas de datos de seguridad (FDS).'
  },
  {
    id: '4.1.4',
    cycle: 'Hacer',
    section: 'IV. Peligros y Riesgos',
    title: 'Realización de mediciones ambientales (higiene industrial)',
    weight: 4.0,
    groups: [60],
    guide: 'Mediciones de ruido, iluminación, material particulado o químicos cuando los peligros lo ameriten.',
    docHint: 'Informes de mediciones higiénicas y socialización al COPASST.'
  },
  {
    id: '4.2.1',
    cycle: 'Hacer',
    section: 'IV. Peligros y Riesgos',
    title: 'Medidas de prevención y control frente a peligros/riesgos',
    weight: 2.5,
    groups: [7, 60],
    guide: 'Ejecutar medidas según jerarquía de controles: eliminación, sustitución, ingeniería, administrativos y EPP.',
    docHint: 'Evidencias de ejecución de controles definidos en la Matriz IPEVR.'
  },
  {
    id: '4.2.2',
    cycle: 'Hacer',
    section: 'IV. Peligros y Riesgos',
    title: 'Verificación de aplicación de medidas por los trabajadores',
    weight: 2.5,
    groups: [60],
    guide: 'Verificar que los trabajadores realmente cumplan procedimientos seguros y usen sus controles.',
    docHint: 'Registros de inspección de comportamiento seguro y uso de EPP.'
  },
  {
    id: '4.2.3',
    cycle: 'Hacer',
    section: 'IV. Peligros y Riesgos',
    title: 'Procedimientos, instructivos, fichas y protocolos seguros',
    weight: 2.5,
    groups: [60],
    guide: 'Documentar procedimientos de trabajo seguro, especialmente para tareas de alto riesgo o equipos críticos.',
    docHint: 'Procedimientos operativos normalizados (PON) / instructivos SST.'
  },
  {
    id: '4.2.4',
    cycle: 'Hacer',
    section: 'IV. Peligros y Riesgos',
    title: 'Inspecciones a instalaciones, maquinaria o equipos',
    weight: 2.5,
    groups: [60],
    guide: 'Realizar inspecciones planeadas con participación del COPASST y hacer seguimiento a hallazgos.',
    docHint: 'Formatos diligenciados de inspecciones locativas y de equipos.'
  },
  {
    id: '4.2.5',
    cycle: 'Hacer',
    section: 'IV. Peligros y Riesgos',
    title: 'Mantenimiento periódico de instalaciones, equipos y herramientas',
    weight: 2.5,
    groups: [21, 60],
    guide: 'Programa de mantenimiento preventivo y correctivo basado en manuales técnicos e inspecciones.',
    docHint: 'Cronograma y hojas de vida / soportes de mantenimiento.'
  },
  {
    id: '4.2.6',
    cycle: 'Hacer',
    section: 'IV. Peligros y Riesgos',
    title: 'Entrega de Elementos de Protección Personal (EPP) y capacitación',
    weight: 2.5,
    groups: [21, 60],
    guide: 'Entregar EPP gratuitos y adecuados al riesgo, capacitar en uso/mantenimiento y reponerlos oportunamente.',
    docHint: 'Matriz de EPP + planillas firmadas de entrega y reposición.'
  },
  // V. Gestión de Amenazas (10%)
  {
    id: '5.1.1',
    cycle: 'Hacer',
    section: 'V. Gestión de Amenazas',
    title: 'Plan de prevención, preparación y respuesta ante emergencias',
    weight: 5.0,
    groups: [21, 60],
    guide: 'Análisis de vulnerabilidad, planos de evacuación, botiquín, extintores y simulacros anuales.',
    docHint: 'Plan de emergencias + actas e informes de simulacro anual.'
  },
  {
    id: '5.1.2',
    cycle: 'Hacer',
    section: 'V. Gestión de Amenazas',
    title: 'Brigada de prevención, preparación y respuesta ante emergencias',
    weight: 5.0,
    groups: [21, 60],
    guide: 'Brigada conformada, capacitada en primeros auxilios, evacuación y control de incendios, y dotada.',
    docHint: 'Acta de conformación de brigada + certificados de capacitación.'
  },

  // ================= VERIFICAR (5%) =================
  {
    id: '6.1.1',
    cycle: 'Verificar',
    section: 'VI. Verificación del SG-SST',
    title: 'Definición de indicadores del SG-SST (Estructura, Proceso, Resultado)',
    weight: 1.25,
    groups: [60],
    guide: 'Definir fichas técnicas de indicadores alineados con objetivos, plan anual y los 6 mínimos de Res. 0312.',
    docHint: 'Matriz y fichas de indicadores del SG-SST.'
  },
  {
    id: '6.1.2',
    cycle: 'Verificar',
    section: 'VI. Verificación del SG-SST',
    title: 'Auditoría anual al cumplimiento del SG-SST',
    weight: 1.25,
    groups: [60],
    guide: 'Ejecutar al menos una auditoría interna anual con persona idónea e independiente del proceso auditado.',
    docHint: 'Programa, plan e informe final de auditoría interna.'
  },
  {
    id: '6.1.3',
    cycle: 'Verificar',
    section: 'VI. Verificación del SG-SST',
    title: 'Revisión anual por la alta dirección y alcance de auditoría',
    weight: 1.25,
    groups: [21, 60],
    guide: 'La gerencia revisa anualmente los resultados del SG-SST, cumplimiento del plan, indicadores y auditorías.',
    docHint: 'Acta de revisión por la alta dirección firmada y divulgada al COPASST.'
  },
  {
    id: '6.1.4',
    cycle: 'Verificar',
    section: 'VI. Verificación del SG-SST',
    title: 'Planificación de la auditoría con participación del COPASST',
    weight: 1.25,
    groups: [60],
    guide: 'Definir alcance, criterios y cronograma de la auditoría anual junto con el COPASST o Vigía.',
    docHint: 'Acta de reunión de planificación de auditoría con el COPASST.'
  },

  // ================= ACTUAR (10%) =================
  {
    id: '7.1.1',
    cycle: 'Actuar',
    section: 'VII. Mejoramiento',
    title: 'Acciones preventivas y correctivas con base en resultados del SG-SST',
    weight: 2.5,
    groups: [60],
    guide: 'Abrir y cerrar acciones preventivas/correctivas frente a desviaciones de indicadores, inspecciones y auditorías.',
    docHint: 'Matriz ACPM (Acciones Correctivas, Preventivas y de Mejora) con evidencias de cierre.'
  },
  {
    id: '7.1.2',
    cycle: 'Actuar',
    section: 'VII. Mejoramiento',
    title: 'Acciones de mejora conforme a revisión de la alta dirección',
    weight: 2.5,
    groups: [60],
    guide: 'Implementar las mejoras ordenadas por la gerencia tras su revisión anual del sistema.',
    docHint: 'Plan de acción derivado de la revisión gerencial con seguimiento.'
  },
  {
    id: '7.1.3',
    cycle: 'Actuar',
    section: 'VII. Mejoramiento',
    title: 'Acciones de mejora con base en investigaciones de AT y EL',
    weight: 2.5,
    groups: [60],
    guide: 'Ejecutar y verificar la eficacia de las medidas definidas en investigaciones de accidentes o incidentes.',
    docHint: 'Seguimiento a planes de acción de investigaciones AT/EL.'
  },
  {
    id: '7.1.4',
    cycle: 'Actuar',
    section: 'VII. Mejoramiento',
    title: 'Plan de mejoramiento y medidas solicitadas por ARL o MinTrabajo',
    weight: 2.5,
    groups: [60],
    guide: 'Elaborar y ejecutar el plan de mejoramiento de Estándares Mínimos y recomendaciones de ARL/MinTrabajo.',
    docHint: 'Plan de mejoramiento firmado y soportes de cumplimiento.'
  }
];

window.SGSST_DATA = {
  PHVA_META,
  STANDARDS_0312
};
})();
