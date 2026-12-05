// Línea de tiempo del short «El secuestro de Fangio» (El Club del Dato). 30 fps, 1080x1920.
// Los cuadros de cada palabra salen de voz/palabras.json.
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL = 3240;

export type Trans = 'cut' | 'whip' | 'zoom';
export const SCENES: {id: number; a: number; b: number; enter: Trans}[] = [
  // Parte 1 · gancho
  {id: 1, a: 0, b: 92, enter: 'cut'}, // auto de carrera a toda velocidad; una mano apaga la imagen
  {id: 2, a: 92, b: 162, enter: 'cut'}, // silueta de Fangio con signo de pregunta
  {id: 3, a: 162, b: 280, enter: 'whip'}, // el casco solo bajo un foco; apretón de manos en sombra
  // Parte 2 · el campeón
  {id: 4, a: 280, b: 437, enter: 'whip'}, // Fangio y las cinco copas
  {id: 5, a: 437, b: 640, enter: 'whip'}, // podio frente al mar; Batista entrega la copa
  {id: 6, a: 640, b: 736, enter: 'whip'}, // el Malecón con autos de carrera y público
  // Parte 3 · el secuestro
  {id: 7, a: 736, b: 908, enter: 'whip'}, // montañas de noche con fogatas
  {id: 8, a: 908, b: 1097, enter: 'whip'}, // lobby del hotel; se acerca el joven (cámara lenta)
  {id: 9, a: 1097, b: 1159, enter: 'cut'}, // «Juan, me va a tener que acompañar»
  {id: 10, a: 1159, b: 1261, enter: 'whip'}, // el auto se aleja; diarios del mundo
  // Parte 4 · el giro
  {id: 11, a: 1261, b: 1355, enter: 'whip'}, // living de los 50: Fangio tranquilo
  {id: 12, a: 1355, b: 1484, enter: 'cut'}, // tres casas; autógrafos
  {id: 13, a: 1484, b: 1539, enter: 'cut'}, // la radio
  {id: 14, a: 1539, b: 1660, enter: 'cut'}, // Faustino Pérez pide disculpas (apretón de manos)
  // Parte 5 · la carrera
  {id: 15, a: 1660, b: 1795, enter: 'zoom'}, // dentro de la radio: la carrera en el Malecón
  {id: 16, a: 1795, b: 1923, enter: 'cut'}, // mancha de aceite (cámara lenta); bandera roja
  {id: 17, a: 1923, b: 2033, enter: 'whip'}, // Fangio escucha la radio, serio
  // Parte 6 · la liberación
  {id: 18, a: 2033, b: 2159, enter: 'whip'}, // iglesia -> embajada argentina
  {id: 19, a: 2159, b: 2275, enter: 'cut'}, // plano picado: el auto llega, Fangio baja
  {id: 20, a: 2275, b: 2362, enter: 'cut'}, // periodistas y flashes
  {id: 21, a: 2362, b: 2567, enter: 'whip'}, // la despedida y la promesa
  // Parte 7 · el final increíble
  {id: 22, a: 2567, b: 2663, enter: 'whip'}, // Fangio mayor vuelve a La Habana
  {id: 23, a: 2663, b: 2746, enter: 'cut'}, // el abrazo con los secuestradores, ahora mayores
  {id: 24, a: 2746, b: 2831, enter: 'cut'}, // la placa en el hotel
  {id: 25, a: 2831, b: 2953, enter: 'zoom'}, // amigos: brindis al atardecer
  {id: 26, a: 2953, b: 3047, enter: 'whip'}, // ¿vos los habrías perdonado?
  {id: 27, a: 3047, b: 3095, enter: 'cut'}, // seguir + logo
  {id: 28, a: 3095, b: TOTAL, enter: 'whip'}, // zoom out hasta el auto del principio -> bucle
];

export const WHIP = 5;
export const ZOOM_OUT = 9;
export const ZOOM_IN = 12;

export const KEYWORDS = new Set([
  1, 2, 5, 9, 13, 20, 23, 25, 29, 33, 34, 43, 48, 52, 59, 68, 73, 75, 76, 84, 92, 94, 102, 109, 113, 120, 122, 131, 135, 140, 146, 156, 157, 160,
  170, 174, 184, 186, 200, 202, 207, 213, 219, 221, 236, 248, 254, 256, 259, 267, 276, 292, 300, 305, 310, 311, 312, 321,
]);
