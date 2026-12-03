// Línea de tiempo del short «El Gritón» (El Club del Dato). 30 fps, 1080x1920.
// Los cuadros de cada palabra salen de voz/palabras.json (ver índices en el comentario de cada escena).
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL = 4140;

export type Trans = 'cut' | 'whip' | 'zoom';
// escenas: [inicio, fin). La transición indicada es la de ENTRADA a la escena.
export const SCENES: {id: number; a: number; b: number; enter: Trans}[] = [
  // Parte 1 · gancho
  {id: 1, a: 0, b: 61, enter: 'cut'}, // monitor verde -> Julio de espaldas («En 1995»)
  {id: 2, a: 61, b: 128, enter: 'cut'}, // Julio de frente, tecleo, módem
  {id: 3, a: 128, b: 261, enter: 'zoom'}, // por la ventana: mapa de América, línea hasta EE. UU., vuelta a Buenos Aires
  {id: 4, a: 261, b: 407, enter: 'whip'}, // edificios de gobierno con alarmas, agentes del FBI
  // Parte 2 · origen
  {id: 5, a: 407, b: 487, enter: 'whip'}, // Jujuy: cerros de colores, escuela (sepia)
  {id: 6, a: 487, b: 664, enter: 'whip'}, // taller del colegio: el chico y la computadora vieja
  {id: 7, a: 664, b: 704, enter: 'zoom'}, // «quedó atrapado»: dentro de la pantalla
  {id: 8, a: 704, b: 769, enter: 'whip'}, // adolescente entre disquetes y revistas
  {id: 9, a: 769, b: 842, enter: 'cut'}, // los hackers y el underground (bajo la calle)
  {id: 10, a: 842, b: 899, enter: 'zoom'}, // apodo «El Gritón» como firma luminosa
  // Parte 3 · ataque
  {id: 11, a: 899, b: 1475, enter: 'whip'}, // la línea de luz: casa -> central -> universidad -> trampolín -> bases
  {id: 12, a: 1475, b: 1613, enter: 'whip'}, // mapa mundial que se enciende punto por punto
  // Parte 4 · giro
  {id: 13, a: 1613, b: 1691, enter: 'whip'}, // técnico frunciendo el ceño («algo raro», cámara lenta)
  {id: 14, a: 1691, b: 1772, enter: 'cut'}, // investigadores siguen el rastro
  {id: 15, a: 1772, b: 1918, enter: 'cut'}, // huella digital de código
  {id: 16, a: 1918, b: 2006, enter: 'whip'}, // juez y martillo
  {id: 17, a: 2006, b: 2125, enter: 'cut'}, // la intervención de la red
  {id: 18, a: 2125, b: 2255, enter: 'whip'}, // meses que pasan; la computadora del FBI
  {id: 19, a: 2255, b: 2340, enter: 'zoom'}, // lupa sobre el río de datos -> huella
  // Parte 5 · caída
  {id: 20, a: 2340, b: 2425, enter: 'whip'}, // Julio en su cuarto; golpes en la puerta
  {id: 21, a: 2425, b: 2546, enter: 'cut'}, // allanamiento: se llevan la computadora
  {id: 22, a: 2546, b: 2737, enter: 'whip'}, // conferencia de prensa
  {id: 23, a: 2737, b: 2887, enter: 'whip'}, // el tratado: sello NO sobre el avión
  // Parte 6 · final increíble
  {id: 24, a: 2887, b: 2957, enter: 'whip'}, // «lo más increíble» (cámara lenta)
  {id: 25, a: 2957, b: 3190, enter: 'whip'}, // oficina moderna con el escudo amarillo
  {id: 26, a: 3190, b: 3290, enter: 'whip'}, // avión cruzando el mapa
  {id: 27, a: 3290, b: 3478, enter: 'cut'}, // tribunal: culpable, condicional, multa
  {id: 28, a: 3478, b: 3694, enter: 'whip'}, // contrato, apretón de manos, edificio corporativo
  // Parte 7 · cierre
  {id: 29, a: 3694, b: 3845, enter: 'whip'}, // pantalla dividida: Julio adolescente / adulto
  {id: 30, a: 3845, b: 3952, enter: 'whip'}, // ¿delincuente o genio?
  {id: 31, a: 3952, b: 4006, enter: 'cut'}, // seguir + logo
  {id: 32, a: 4006, b: TOTAL, enter: 'whip'}, // vuelta al cuarto y zoom al monitor -> bucle
];

export const WHIP = 5;
export const ZOOM_OUT = 9;
export const ZOOM_IN = 12;

// palabras resaltadas en amarillo (índices de palabras.json)
export const KEYWORDS = new Set([
  1, 10, 14, 20, 28, 34, 43, 49, 57, 65, 76, 79, 83, 84, 95, 107, 112, 120, 129, 134, 141, 152, 153, 154, 155, 157, 164, 175, 176, 183, 190,
  197, 216, 223, 231, 242, 255, 263, 274, 280, 291, 296, 310, 313, 322, 329, 347, 357, 359, 367, 370, 375, 380, 381, 382, 391,
]);
