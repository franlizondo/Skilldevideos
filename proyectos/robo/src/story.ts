// Línea de tiempo del short «El robo del siglo» (El Club del Dato). 30 fps, 1080x1920.
// Los cuadros de cada palabra salen de voz/palabras.json.
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL = 3510;

export type Trans = 'cut' | 'whip' | 'zoom';
export const SCENES: {id: number; a: number; b: number; enter: Trans}[] = [
  {id: 1, a: 0, b: 44, enter: 'cut'}, // nota en la mesa vacía; zoom out al salón
  {id: 2, a: 44, b: 112, enter: 'whip'}, // el banco rodeado de patrulleros; bala tachada
  {id: 3, a: 112, b: 202, enter: 'whip'}, // rehenes cantan con la torta
  {id: 4, a: 202, b: 269, enter: 'whip'}, // desaparecen; la nota (punch en carta)
  {id: 5, a: 269, b: 352, enter: 'cut'}, // esposas bajo el foco (cámara lenta)
  {id: 6, a: 352, b: 490, enter: 'whip'}, // avenida con palmeras; calendario
  {id: 7, a: 490, b: 575, enter: 'cut'}, // sol de mediodía; reloj
  {id: 8, a: 575, b: 655, enter: 'whip'}, // cinco siluetas entran (cámara lenta)
  {id: 9, a: 655, b: 737, enter: 'cut'}, // la pistola de juguete
  {id: 10, a: 737, b: 784, enter: 'whip'}, // 23 rehenes
  {id: 11, a: 784, b: 877, enter: 'whip'}, // familias pegadas a la tele
  {id: 12, a: 877, b: 976, enter: 'whip'}, // vista aérea: la manzana rodeada
  {id: 13, a: 976, b: 1102, enter: 'whip'}, // el negociador, calmado, al teléfono
  {id: 14, a: 1102, b: 1176, enter: 'cut'}, // el repartidor deja pizzas y gaseosas
  {id: 15, a: 1176, b: 1300, enter: 'whip'}, // feliz cumpleaños
  {id: 16, a: 1300, b: 1401, enter: 'cut'}, // parecía una negociación... era una distracción; zoom al teléfono
  {id: 17, a: 1401, b: 1566, enter: 'zoom'}, // la bóveda: 140 cajas
  {id: 18, a: 1566, b: 1639, enter: 'cut'}, // plata, joyas, dólares
  {id: 19, a: 1639, b: 1778, enter: 'whip'}, // el agujero y el túnel con gomones
  {id: 20, a: 1778, b: 1886, enter: 'whip'}, // siete horas; la policía entra
  {id: 21, a: 1886, b: 1954, enter: 'cut'}, // los rehenes salen
  {id: 22, a: 1954, b: 2043, enter: 'cut'}, // armas de juguete sobre la manta
  {id: 23, a: 2043, b: 2122, enter: 'whip'}, // no estaban (cámara lenta)
  {id: 24, a: 2122, b: 2163, enter: 'cut'}, // el policía levanta la nota
  {id: 25, a: 2163, b: 2327, enter: 'cut'}, // la nota se escribe
  {id: 26, a: 2327, b: 2476, enter: 'whip'}, // la camioneta se aleja de noche; 19 millones
  {id: 27, a: 2476, b: 2612, enter: 'whip'}, // la esposa enojada
  {id: 28, a: 2612, b: 2656, enter: 'cut'}, // llama a la fiscalía; zoom al celular
  {id: 29, a: 2656, b: 2716, enter: 'zoom'}, // patrulleros en varias casas; esposas
  {id: 30, a: 2716, b: 2864, enter: 'whip'}, // «amores» brilla en la nota
  {id: 31, a: 2864, b: 2967, enter: 'whip'}, // condenados y hoy libres
  {id: 32, a: 2967, b: 3055, enter: 'whip'}, // la caja fuerte vacía
  {id: 33, a: 3055, b: 3175, enter: 'cut'}, // la señora mira su caja vacía
  {id: 34, a: 3175, b: 3266, enter: 'whip'}, // ¿genios o ladrones?
  {id: 35, a: 3266, b: 3315, enter: 'cut'}, // te leo en los comentarios
  {id: 36, a: 3315, b: 3366, enter: 'cut'}, // seguir + logo
  {id: 37, a: 3366, b: TOTAL, enter: 'whip'}, // zoom a la nota del principio (bucle)
];

export const WHIP = 5;
export const ZOOM_OUT = 9;
export const ZOOM_IN = 12;

export const KEYWORDS = new Set([2, 9, 14, 22, 30, 31, 38, 42, 44, 45, 52, 53, 59, 61, 62, 71, 75, 76, 85, 90, 94, 96, 99, 104, 110, 117, 126, 130, 131, 134, 135, 136, 143, 148, 154, 161, 163, 164, 166, 170, 175, 177, 180, 184, 191, 194, 198, 199, 201, 205, 208, 218, 223, 228, 233, 238, 241, 248, 251, 256, 262, 263, 270, 273, 277, 279, 282, 287, 292, 294, 303]);
