// Página pilar de kinesiología: la URL principal para "kinesiología en Mendoza".
// Versión mínima pedida por el profesional: introducción, kinesiología deportiva y la
// integración con la fisioterapia invasiva. Sin tablas ni preguntas frecuentes.
export default {
  path: '/kinesiologia-mendoza/',
  title: 'Kinesiología en {{CIUDAD}} y {{LOCALIDAD}} | {{NOMBRE}}',
  description:
    'Kinesiología y kinesiología deportiva en {{CIUDAD}}, integrada con fisioterapia invasiva ecoguiada y rehabilitación activa. Consultorio en {{LOCALIDAD}}.',
  h1: 'Kinesiología en {{CIUDAD}}',
  lead:
    'En {{NOMBRE}} la kinesiología combina fisioterapia invasiva ecoguiada con rehabilitación activa: tratamos la estructura lesionada con precisión y la preparamos para volver a tolerar carga.',
  answer:
    'En {{NOMBRE}}, en {{LOCALIDAD}} ({{CIUDAD}}), hacemos kinesiología y kinesiología deportiva con evaluación clínica y ecografía musculoesquelética. Cuando la lesión lo necesita, sumamos fisioterapia invasiva ecoguiada y la integramos con rehabilitación activa, para volver a entrenar, trabajar o moverte sin dolor.',
  updated: '2026-11-30',
  seo: {
    primary: 'kinesiología Mendoza',
    secondary: ['kinesiólogo en Mendoza', 'kinesiología deportiva Mendoza', 'kinesiología Luján de Cuyo', 'kinesiología Chacras de Coria', 'rehabilitación activa Mendoza'],
    intent: 'Comercial local: encontrar dónde hacer kinesiología en Mendoza y entender cómo se integra con la fisioterapia invasiva.',
    entities: ['kinesiología', 'kinesiología deportiva', 'fisioterapia invasiva ecoguiada', 'ecografía musculoesquelética', 'rehabilitación activa', 'ejercicio terapéutico', 'Luján de Cuyo'],
  },
  facts: [
    { label: 'Consultorio', value: '{{LOCALIDAD}}, {{CIUDAD}}' },
    { label: 'Evaluación', value: 'Clínica y con ecografía musculoesquelética' },
    { label: 'Tratamiento', value: 'Fisioterapia invasiva ecoguiada' },
    { label: 'Recuperación', value: 'Rehabilitación activa' },
  ],
  waMessage: 'Hola, quería consultar por kinesiología.',

  body: `
## Kinesiología

En Argentina, la **kinesiología** es la profesión que en otros países se llama fisioterapia. Su objetivo es recuperar la función del cuerpo después de una lesión o frente a un dolor que limita la actividad. En {{NOMBRE}} trabajamos con un enfoque concreto: primero entender qué estructura está lesionada, con evaluación clínica y ecografía, y después tratarla con precisión. Atendemos en nuestro consultorio de {{LOCALIDAD}}.

## Kinesiología deportiva

La [kinesiología deportiva](/kinesiologia-mendoza/deportiva/) acompaña a quienes entrenan o compiten, desde deportistas amateurs hasta quienes se preparan para una competencia. Se ocupa de las lesiones propias del deporte, como [tendinopatías](/lesiones/tendinitis/) y [desgarros musculares](/lesiones/desgarros-musculares/), y del camino de vuelta a la actividad con criterios claros.

{{CTA}}

## Cómo se integra con la fisioterapia invasiva

La [fisioterapia invasiva ecoguiada](/fisioterapia-invasiva-ecoguiada/) es parte de nuestra kinesiología, no un tratamiento aislado. Con agujas ultrafinas y guía ecográfica actuamos directamente sobre el tendón, el músculo, el ligamento o el nervio afectado. Según el caso, puede ser [EPI](/tratamientos/epi-electrolisis-percutanea/), [neuromodulación percutánea](/tratamientos/neuromodulacion-percutanea-ecoguiada/), [MEP](/tratamientos/microelectrolisis-percutanea-mep/) o [punción seca](/tratamientos/puncion-seca-ecoguiada/).

Ese tratamiento prepara al tejido, y la **rehabilitación activa** completa el proceso: ejercicio terapéutico y progresión de cargas para que la estructura vuelva a tolerar lo que le pedís en tu deporte, tu trabajo o tu vida diaria.
`,
};
