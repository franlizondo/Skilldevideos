// Línea de tiempo del short «Enrique VIII y sus seis esposas» (El Club del Dato). 30 fps, 1080x1920.
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL = 3690;

export type Trans = 'cut' | 'whip' | 'zoom';
export const SCENES: {id: number; a: number; b: number; enter: Trans}[] = [
  {id: 1, a: 0, b: 96, enter: 'cut'}, // la carta con sello; zoom out; la rompe
  {id: 2, a: 96, b: 170, enter: 'cut'}, // las mitades caen (punch en la carta rota)
  {id: 3, a: 170, b: 224, enter: 'whip'}, // seis siluetas
  {id: 4, a: 224, b: 309, enter: 'whip'}, // el reloj de arena se da vuelta
  {id: 5, a: 309, b: 422, enter: 'whip'}, // torneo a caballo (1509)
  {id: 6, a: 422, b: 538, enter: 'cut'}, // el laúd y la poesía
  {id: 7, a: 538, b: 682, enter: 'whip'}, // obsesión: la corona y el hijo varón
  {id: 8, a: 682, b: 814, enter: 'whip'}, // Catalina de Aragón y una hija
  {id: 9, a: 814, b: 928, enter: 'whip'}, // el Papa dice que no
  {id: 10, a: 928, b: 965, enter: 'cut'}, // Enrique se levanta furioso
  {id: 11, a: 965, b: 1019, enter: 'cut'}, // el mapa partido por el rayo
  {id: 12, a: 1019, b: 1072, enter: 'whip'}, // 1534: el trono y la corte
  {id: 13, a: 1072, b: 1169, enter: 'cut'}, // la mitra sobre la corona
  {id: 14, a: 1169, b: 1240, enter: 'whip'}, // nace una iglesia nueva
  {id: 15, a: 1240, b: 1314, enter: 'cut'}, // casamiento con Ana Bolena
  {id: 16, a: 1314, b: 1399, enter: 'zoom'}, // tarjeta: Ana con una bebé
  {id: 17, a: 1399, b: 1469, enter: 'cut'}, // terminó mal para ella
  {id: 18, a: 1469, b: 1573, enter: 'cut'}, // la torre oscura y el cuervo
  {id: 19, a: 1573, b: 1681, enter: 'zoom'}, // tarjeta: Juana Seymour y el varón
  {id: 20, a: 1681, b: 1759, enter: 'cut'}, // la vela se apaga
  {id: 21, a: 1759, b: 1904, enter: 'zoom'}, // el retrato de Ana de Cleves
  {id: 22, a: 1904, b: 2044, enter: 'cut'}, // la real; el rey decepcionado; anula
  {id: 23, a: 2044, b: 2101, enter: 'zoom'}, // tarjeta: Catalina Howard
  {id: 24, a: 2101, b: 2164, enter: 'cut'}, // otra torre oscura
  {id: 25, a: 2164, b: 2269, enter: 'zoom'}, // Catalina Parr cuida al rey viejo
  {id: 26, a: 2269, b: 2351, enter: 'whip'}, // las seis en fila
  {id: 27, a: 2351, b: 2516, enter: 'cut'}, // los íconos
  {id: 28, a: 2516, b: 2615, enter: 'whip'}, // el trono vacío (1547)
  {id: 29, a: 2615, b: 2702, enter: 'cut'}, // Eduardo, el niño rey
  {id: 30, a: 2702, b: 2773, enter: 'cut'}, // Eduardo se desvanece
  {id: 31, a: 2773, b: 2860, enter: 'whip'}, // la hija que él no quería
  {id: 32, a: 2860, b: 2922, enter: 'cut'}, // Isabel toma la corona (cámara lenta)
  {id: 33, a: 2922, b: 3027, enter: 'cut'}, // zoom out épico con los barcos
  {id: 34, a: 3027, b: 3097, enter: 'cut'}, // 45 años; el fantasma boquiabierto
  {id: 35, a: 3097, b: 3326, enter: 'whip'}, // pantalla dividida
  {id: 36, a: 3326, b: 3440, enter: 'whip'}, // presentador: ¿cuál salió ganando?
  {id: 37, a: 3440, b: 3505, enter: 'cut'}, // seguir + logo
  {id: 38, a: 3505, b: TOTAL, enter: 'whip'}, // zoom a la carta del principio (bucle)
];

export const WHIP = 5;
export const ZOOM_OUT = 9;
export const ZOOM_IN = 12;

export const KEYWORDS = new Set([4, 12, 15, 24, 25, 26, 30, 32, 34, 35, 37, 39, 43, 46, 47, 51, 57, 59, 63, 67, 72, 76, 83, 85, 91, 94, 101, 107, 108, 115, 116, 125, 127, 129, 133, 134, 141, 143, 152, 157, 159, 167, 169, 173, 174, 178, 181, 188, 189, 196, 199, 200, 201, 202, 203, 204, 208, 213, 220, 227, 232, 236, 237, 243, 250, 257, 262, 266, 271, 272, 280, 284, 289, 291, 294, 296, 302, 305]);
