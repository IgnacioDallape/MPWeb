// Página pilar de kinesiología: la URL principal para "kinesiología en Mendoza".
// Versión breve (pedido del cliente): el foco está en la fisioterapia invasiva como parte de la kinesiología.
export default {
  path: '/kinesiologia-mendoza/',
  title: 'Kinesiología en {{CIUDAD}} y {{LOCALIDAD}} | {{NOMBRE}}',
  description:
    'Kinesiología en {{CIUDAD}} con fisioterapia invasiva ecoguiada y rehabilitación activa: evaluación con ecografía y ejercicio. Consultorio en {{LOCALIDAD}}.',
  h1: 'Kinesiología en {{CIUDAD}}',
  lead:
    'En {{NOMBRE}} la kinesiología combina fisioterapia invasiva ecoguiada con rehabilitación activa: tratamos la estructura lesionada con precisión y la preparamos para volver a tolerar carga.',
  answer:
    'En {{NOMBRE}}, en {{LOCALIDAD}} ({{CIUDAD}}), hacemos kinesiología con evaluación clínica y ecografía musculoesquelética. Cuando la lesión lo necesita, sumamos fisioterapia invasiva ecoguiada (EPI, neuromodulación, MEP o punción seca) y la integramos con rehabilitación activa: ejercicio terapéutico y progresión de cargas para volver a entrenar, trabajar o moverte sin dolor.',
  updated: '2026-11-30',
  seo: {
    primary: 'kinesiología Mendoza',
    secondary: ['kinesiólogo en Mendoza', 'kinesiología Luján de Cuyo', 'kinesiólogo Luján de Cuyo', 'kinesiología Chacras de Coria', 'fisioterapia Mendoza', 'kinesiología con ecografía', 'rehabilitación activa Mendoza'],
    intent: 'Comercial local: encontrar dónde hacer kinesiología en Mendoza y entender cómo se integra la fisioterapia invasiva con la rehabilitación.',
    entities: ['Licenciatura en Kinesiología y Fisiatría', 'fisioterapia invasiva ecoguiada', 'ecografía musculoesquelética', 'rehabilitación activa', 'ejercicio terapéutico', 'progresión de cargas', 'Luján de Cuyo', 'Chacras de Coria'],
  },
  facts: [
    { label: 'Consultorio', value: '{{LOCALIDAD}}, {{CIUDAD}}' },
    { label: 'Evaluación', value: 'Clínica y con ecografía musculoesquelética' },
    { label: 'Tratamiento', value: 'Fisioterapia invasiva ecoguiada' },
    { label: 'Recuperación', value: 'Rehabilitación activa y progresión de cargas' },
  ],
  waMessage: 'Hola, quería consultar por kinesiología.',

  body: `
## Kinesiología con fisioterapia invasiva ecoguiada

En Argentina, la **kinesiología** es la profesión que en otros países se llama fisioterapia. En {{NOMBRE}} la trabajamos con un enfoque concreto: primero entender qué estructura está lesionada y después tratarla con precisión.

Para eso usamos la **[fisioterapia invasiva ecoguiada](/fisioterapia-invasiva-ecoguiada/)**: tratamientos con agujas ultrafinas que llegan al tendón, el músculo, el ligamento o el nervio afectado con guía ecográfica en tiempo real. Según el caso, puede ser [EPI](/tratamientos/epi-electrolisis-percutanea/), [neuromodulación percutánea](/tratamientos/neuromodulacion-percutanea-ecoguiada/), [MEP](/tratamientos/microelectrolisis-percutanea-mep/) o [punción seca](/tratamientos/puncion-seca-ecoguiada/).

## ¿Cómo se integra con la rehabilitación activa?

La aguja no reemplaza a la rehabilitación: la prepara. El tratamiento ecoguiado actúa sobre el tejido lesionado y la **rehabilitación activa** hace que ese tejido vuelva a tolerar lo que le pedís.

| Etapa | Qué hacemos |
|---|---|
| Evaluación | Entrevista, exploración física y ecografía de la zona |
| Tratamiento | Fisioterapia invasiva ecoguiada cuando la evaluación lo indica |
| Rehabilitación activa | Ejercicio terapéutico adaptado a tu lesión y a tu actividad |
| Vuelta a la actividad | Progresión de cargas hasta tu deporte o tu trabajo |

Cada sesión suele durar entre 45 y 60 minutos y una parte importante del avance ocurre con los ejercicios que hacés entre sesiones.

{{CTA}}

## ¿Qué tratamos?

Tendinopatías, lesiones musculares, lesiones ligamentarias y afecciones del sistema nervioso periférico. Las vemos en el marco de la [kinesiología deportiva](/kinesiologia-mendoza/deportiva/), la [traumatológica](/kinesiologia-mendoza/traumatologica/), la [rehabilitación postquirúrgica](/kinesiologia-mendoza/postquirurgica/) y la [rehabilitación de esguinces](/kinesiologia-mendoza/esguinces/). El listado completo está en [patologías](/lesiones/).

## Zonas que atendemos

El consultorio está en **{{LOCALIDAD}}** y recibimos pacientes de Chacras de Coria, Vistalba, Carrodilla, Godoy Cruz, Ciudad de Mendoza, Maipú, Guaymallén y Las Heras. Para la ubicación y los turnos, entrá en [contacto](/contacto/).

## ¿Cuándo consultar primero con un médico?

Si el dolor aparece tras un golpe fuerte con deformidad o imposibilidad de apoyar, si hay pérdida de fuerza progresiva, fiebre o dolor que empeora mucho de noche, consultá primero al médico. Si aparece alguna de estas señales en la evaluación, te derivamos antes de avanzar.
`,

  faqs: [
    {
      q: '¿Dónde hacer kinesiología en Mendoza?',
      a: 'En {{NOMBRE}} atendemos en un consultorio en {{LOCALIDAD}}, con evaluación clínica y ecografía musculoesquelética. Recibimos pacientes de Chacras de Coria, Godoy Cruz, Ciudad de Mendoza, Maipú, Guaymallén y Las Heras. Para coordinar un turno, escribinos por WhatsApp.',
    },
    {
      q: '¿Siempre se usan agujas en el tratamiento?',
      a: 'No. La fisioterapia invasiva ecoguiada se suma cuando la evaluación muestra que puede ayudar, y siempre con tu acuerdo. La rehabilitación activa con ejercicio terapéutico está presente en todos los casos.',
    },
    {
      q: '¿Qué diferencia hay entre kinesiología y fisioterapia?',
      a: 'Es la misma profesión con distinto nombre: en Argentina se llama kinesiología y el título es Licenciatura en Kinesiología y Fisiatría; en España y otros países se dice fisioterapia.',
    },
    {
      q: '¿Hace falta orden médica para ir al kinesiólogo?',
      a: 'Depende de cómo vayas a pagar las sesiones. Muchas obras sociales y prepagas la piden para cubrir el tratamiento; de manera particular en general no es imprescindible para la evaluación. Consultanos por WhatsApp con tu cobertura.',
    },
  ],
};
