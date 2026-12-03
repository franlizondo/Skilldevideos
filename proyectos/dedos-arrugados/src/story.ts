// Línea de tiempo del short «¿Por qué se arrugan los dedos?» (El Club del Dato).
// 30 fps, 1080x1920, 1830 cuadros = 61.0 s. Los cuadros de cada palabra salen de voz/palabras.json.
//
// Palabras (cuadro): Tus dedos 0 · mojan 51 · Tu cerebro 70 · a propósito 99/102 · Y la prueba 128 · increíble 158
//   Todos 190 · piel 218 · absorbe 223 · agua 236 · hincha 256 · esponja 282
//   Pero 304 · años 30 316/323 · médicos 349 · raro 384 · nervio 412 · dedo 429 · dañado 445 · ese dedo 466/476 · no 489 · arrugaba 503
//   Si fuera 526 · solo agua 537/546 · igual 591
//   Lo que pasa 616 · sistema nervioso 647/659 · respiración 716 · corazón 743 · achica 763 · vasitos 780 · sangre 797
//   piel 827 · y la piel se pliega 846-869
//   Pero 892 · lo más loco 897-914 · ¿para qué? 953/959
//   Una teoría 977 · arrugas 1010 · dibujo 1048 · cubierta 1068 · sacan el agua 1093/1109 · agarrar mejor 1124/1137
//   En 2013 1158/1162 · experimento 1193 · prueba 1227 · dedos arrugados 1256/1263 · bolitas 1309 · más rápido 1336/1346
//   Aunque 1370 · otro estudio 1376/1387 · diferencia 1421 · así que 1448 · misterio 1471 · abierto 1494
//   ¿Vos qué creés 1519-1528 · agarrar 1558 · Te leo 1594 · comentarios 1621 · sigue 1654 · El Club del Dato 1667-1682
//   todos los días 1700 · historia real 1736/1745 · inventada 1772 (termina ~1791)
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL = 1830;

export type Trans = 'cut' | 'whip' | 'zoom';
// escenas: [inicio, fin). La transición indicada es la de ENTRADA a la escena.
export const SCENES: {id: number; a: number; b: number; enter: Trans}[] = [
  {id: 1, a: 0, b: 70, enter: 'cut'}, // dedos arrugados saliendo de la bañera
  {id: 2, a: 70, b: 128, enter: 'whip'}, // cerebro pícaro con control remoto
  {id: 3, a: 128, b: 188, enter: 'whip'}, // presentador con lupa
  {id: 4, a: 188, b: 302, enter: 'cut'}, // dedo esponja + cruz de falso
  {id: 5, a: 302, b: 524, enter: 'zoom'}, // consultorio de los años 30 en sepia
  {id: 6, a: 524, b: 612, enter: 'whip'}, // presentador: «¿ves?»
  {id: 7, a: 612, b: 890, enter: 'zoom'}, // corte del dedo: nervios, vasitos, piel
  {id: 8, a: 890, b: 975, enter: 'whip'}, // ¿para qué? (cámara lenta)
  {id: 9, a: 975, b: 1156, enter: 'whip'}, // cubierta y dedo en la lluvia
  {id: 10, a: 1156, b: 1366, enter: 'whip'}, // experimento de las bolitas
  {id: 11, a: 1366, b: 1515, enter: 'whip'}, // científicos discutiendo
  {id: 12, a: 1515, b: TOTAL, enter: 'whip'}, // cierre
];

export const WHIP = 5; // cuadros de cada lado del corte
export const ZOOM_OUT = 9; // cuadros entrando en el objeto
export const ZOOM_IN = 12; // cuadros saliendo en la escena nueva

// cuadro donde la cámara del cierre empieza a entrar en el cuadrito de la pared (la foto de la bañera) -> bucle
export const LOOP_HANDOFF = 1792;

// palabras resaltadas en amarillo (índices de palabras.json)
export const KEYWORDS = new Set([
  1, 4, 9, 13, 18, 23, 31, 36, 38, 41, 44, 49, 54, 58, 63, 71, 77, 80, 81, 83, 94, 98, 102, 108, 112, 115, 121, 123, 125, 133,
  137, 140, 146, 150, 152, 158, 166, 170, 171, 172, 173, 182,
]);
