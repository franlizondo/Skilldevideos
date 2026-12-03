// Línea de tiempo del short «Tu celular y Einstein» (El Club del Dato).
// 30 fps, 1080x1920, 1860 cuadros = 62.0 s. Los cuadros de cada palabra salen de voz/palabras.json.
//
// Palabras clave (cuadro):  Einstein 64 · él 114 · estarías 145 · perdido 158 · Y la explicación 184 · pensás 250
//   A 20.000 269 · satélites 341 · 14.000 403 · Cada uno 465 · reloj 495 · atómico 504 · manda 527
//   Tu celular escucha 596 · cuatro 645 · mide 663 · calcula 749 · estás 776 · Sin internet 804/811
//   Pero 825 · lo más loco 845-861 · allá arriba 901 · tiempo 934 · igual 969
//   Como van 989 · atrasan 1052 · gravedad 1091 · adelantan 1155
//   En total 1181 · 38 1220 · millonésimas 1235 · día 1294
//   Parece nada 1312 · corregirlo 1360 · GPS 1387 · equivocaría 1414 · 11 1438 · kilómetros 1452 · día 1478
//   Por eso 1495 · ajustan 1531 · Einstein 1570
//   ¿Sabías 1594 · relatividad 1640 · Te leo 1665 · sigue 1715 · El Club del Dato 1731 · inventada 1837
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL = 1860;

export type Trans = 'cut' | 'whip' | 'zoom';
// escenas: [inicio, fin). La transición indicada es la de ENTRADA a la escena.
export const SCENES: {id: number; a: number; b: number; enter: Trans}[] = [
  {id: 1, a: 0, b: 184, enter: 'cut'},
  {id: 2, a: 184, b: 269, enter: 'whip'},
  {id: 3, a: 269, b: 465, enter: 'whip'},
  {id: 4, a: 465, b: 596, enter: 'cut'},
  {id: 5, a: 596, b: 825, enter: 'zoom'},
  {id: 6, a: 825, b: 989, enter: 'whip'},
  {id: 7, a: 989, b: 1181, enter: 'whip'},
  {id: 8, a: 1181, b: 1312, enter: 'cut'},
  {id: 9, a: 1312, b: 1495, enter: 'whip'},
  {id: 10, a: 1495, b: 1594, enter: 'whip'},
  {id: 11, a: 1594, b: TOTAL, enter: 'zoom'},
];

export const WHIP = 5; // cuadros de cada lado del corte
export const ZOOM_OUT = 9; // cuadros entrando en el objeto
export const ZOOM_IN = 12; // cuadros saliendo en la escena nueva

// cuadro donde la escena 11 se mete en el celular del principio (zoom out final -> bucle)
export const LOOP_HANDOFF = 1815;

// palabras resaltadas en amarillo en los subtítulos (índices de palabras.json)
export const KEYWORDS = new Set([
  7, 17, 23, 29, 35, 43, 51, 52, 57, 68, 83, 87, 93, 96, 104, 108, 115, 120, 121, 127, 132, 136, 137, 150, 157, 166, 167,
  168, 169, 178,
]);
