// Línea de tiempo del short «Fernando, el perro de Resistencia» (El Club del Dato). 30 fps, 1080x1920.
// Los cuadros de cada palabra salen de voz/palabras.json.
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL = 2760;

export type Trans = 'cut' | 'whip' | 'zoom';
export const SCENES: {id: number; a: number; b: number; enter: Trans}[] = [
  {id: 1, a: 0, b: 82, enter: 'cut'}, // la estatua; zoom out a la plaza llena con flores
  {id: 2, a: 82, b: 145, enter: 'whip'}, // un perro de la calle (punch)
  {id: 3, a: 145, b: 200, enter: 'cut'}, // la gente deja flores
  {id: 4, a: 200, b: 251, enter: 'cut'}, // silueta bajo el farol: «vas a entender por qué»
  {id: 5, a: 251, b: 316, enter: 'whip'}, // Resistencia de noche, Nochebuena
  {id: 6, a: 316, b: 386, enter: 'cut'}, // relámpago: 1951
  {id: 7, a: 386, b: 503, enter: 'cut'}, // el perrito empapado bajo la lluvia (travelling)
  {id: 8, a: 503, b: 568, enter: 'whip'}, // entra al bar y se sacude
  {id: 9, a: 568, b: 629, enter: 'cut'}, // los clientes sonríen: ¿de dónde venía?
  {id: 10, a: 629, b: 675, enter: 'cut'}, // lo llamaron Fernando (zoom a la cara)
  {id: 11, a: 675, b: 761, enter: 'whip'}, // el mozo le acerca un plato: se quedó para siempre
  {id: 12, a: 761, b: 864, enter: 'whip'}, // camina por la vereda, todos lo saludan
  {id: 13, a: 864, b: 922, enter: 'cut'}, // bajo una mesa de bar
  {id: 14, a: 922, b: 986, enter: 'whip'}, // fiestas y conciertos (bandoneón, guirnaldas)
  {id: 15, a: 986, b: 1100, enter: 'cut'}, // músicos, artistas y hasta políticos
  {id: 16, a: 1100, b: 1175, enter: 'whip'}, // el oído increíble; zoom a la guitarra
  {id: 17, a: 1175, b: 1231, enter: 'zoom'}, // el guitarrista desafina
  {id: 18, a: 1231, b: 1302, enter: 'cut'}, // Fernando ofendido se va
  {id: 19, a: 1302, b: 1391, enter: 'whip'}, // la fila de la vacunación
  {id: 20, a: 1391, b: 1490, enter: 'cut'}, // Fernando solo en la fila
  {id: 21, a: 1490, b: 1564, enter: 'whip'}, // collar y patente
  {id: 22, a: 1564, b: 1643, enter: 'cut'}, // el primer perro civilizado
  {id: 23, a: 1643, b: 1741, enter: 'whip'}, // un señor se burla en el bar
  {id: 24, a: 1741, b: 1796, enter: 'cut'}, // le da la espalda (cámara lenta)
  {id: 25, a: 1796, b: 1887, enter: 'whip'}, // 28 de mayo de 1963: la calle vacía al atardecer
  {id: 26, a: 1887, b: 1969, enter: 'cut'}, // faros a lo lejos frente a la Casa de Gobierno
  {id: 27, a: 1969, b: 2033, enter: 'cut'}, // la ciudad se paraliza
  {id: 28, a: 2033, b: 2156, enter: 'cut'}, // el entierro más concurrido
  {id: 29, a: 2156, b: 2224, enter: 'whip'}, // dos monumentos
  {id: 30, a: 2224, b: 2309, enter: 'cut'}, // chicos acarician la estatua
  {id: 31, a: 2309, b: 2428, enter: 'whip'}, // la canción «Callejero»
  {id: 32, a: 2428, b: 2517, enter: 'whip'}, // presentador: ¿conocías la historia?
  {id: 33, a: 2517, b: 2585, enter: 'cut'}, // seguir + logo
  {id: 34, a: 2585, b: TOTAL, enter: 'whip'}, // zoom in a la estatua del principio (bucle)
];

export const WHIP = 5;
export const ZOOM_OUT = 9;
export const ZOOM_IN = 12;

export const KEYWORDS = new Set([6, 9, 12, 17, 23, 24, 25, 27, 32, 35, 36, 40, 42, 50, 56, 60, 63, 66, 69, 71, 74, 81, 82, 85, 91, 92, 96, 102, 106, 115, 119, 124, 126, 131, 133, 142, 148, 154, 156, 158, 166, 168, 173, 177, 181, 189, 190, 196, 201, 209, 211, 212, 217, 222, 224, 227, 229, 235, 238]);
