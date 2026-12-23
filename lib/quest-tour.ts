import type { Language } from '../content/portfolio';
import tour from '../content/quest-tour.json';
import { characterCopy } from '../content/quest-characters';

export type TourKey = Exclude<keyof typeof tour.es, 'cat-budget'>;
export type TourAction =
  | { type: 'choice'; success: boolean }
  | { type: 'mentor'; success: boolean }
  | { type: 'assign'; task: number; actor: number }
  | { type: 'tests' }
  | { type: 'release' };
export type TourBeat =
  | { kind: 'intro'; id: string; actor: number; speaker: string; line: string; path?: string }
  | { kind: 'reason'; id: string; speaker: string; line: string; path: string; action: TourAction }
  | { kind: 'move' | 'settle'; id: string; actor: number; task: number; speaker: string; line: string };

export function reason(language: Language, key: TourKey, action: TourAction): TourBeat {
  return { kind: 'reason', id: key, speaker: 'Sofi', line: tour[language][key], path: `/quest/narration/${language}/tour-${key}.mp3`, action };
}

export function introduce(language: Language, actor: number): TourBeat {
  const card = (['trainee', 'backend', 'nahue'] as const)[actor];
  const profile = characterCopy[language][card];
  return {
    kind: 'intro', id: `intro-${actor}`, actor, speaker: profile.name,
    line: actor === 2
      ? language === 'es' ? 'Coordino prioridades, tengo el contexto del cliente y asumo la responsabilidad de la entrega.' : 'I coordinate priorities, have the client context and take responsibility for delivery.'
      : profile.lines[0][0],
    path: actor === 2 ? undefined : `/quest/narration/${language}/npc-${card}-0-0.mp3`,
  };
}

export function manualHint(language: Language, station: number, done: boolean, teamCalled: boolean, teamReady: boolean, allDone: boolean) {
  const es = language === 'es';
  if (allDone) return es ? ['Revisá el monitor antes de aprobar la entrega.', 'Los cinco objetivos deben estar resueltos.'] : ['Check the monitor before approving delivery.', 'All five objectives must be resolved.'];
  if (done) return es ? ['Explorá el siguiente puesto iluminado.', 'También podés tocar el monitor para revisar qué falta.'] : ['Explore the next illuminated workstation.', 'You can also tap the monitor to see what remains.'];
  if (station === 3 && teamCalled && !teamReady) return es
    ? ['Tocá los «…» de cada compañero para conocer su rol antes de asignarle una tarea.', 'Compará disponibilidad, contexto y riesgo. Arrastrá al personaje o seleccionalo y tocá un destino.']
    : ['Tap each teammate’s “…” to learn their role before assigning work.', 'Compare capacity, context and risk. Drag a character or select them and tap a destination.'];
  if (station === 3 && teamReady) return es ? ['El dev te está llamando. Escuchá su duda.', 'Buscá una forma de desbloquearlo sin quitarle autonomía.'] : ['The developer is calling you. Listen to their question.', 'Look for a way to unblock them without taking away autonomy.'];
  return (es ? [
    ['Leé el incidente y las opciones en el escritorio.', '¿Qué regla todavía no está acordada?'],
    ['Mirá qué necesita hacer el usuario mientras procesa el sistema.', '¿Qué debería ocurrir fuera de la petición HTTP?'],
    ['Antes de elegir, pensá qué puede verificar un agente.', '¿Quién conserva el contexto y la responsabilidad de los cambios?'],
    ['Tocá Convocar refuerzos para conocer al equipo.', 'No todas las tareas requieren la misma experiencia.'],
    ['Usá el terminal para comprobar las reglas.', 'Los estados PASS deben reflejar evidencia, no promesas.'],
  ] : [
    ['Read the incident and the options at the desk.', 'Which rule is still undefined?'],
    ['Think about what the user needs while the system works.', 'What should happen outside the HTTP request?'],
    ['Before choosing, consider what an agent can verify.', 'Who retains context and responsibility for changes?'],
    ['Tap Call reinforcements to meet the team.', 'Not every task needs the same experience.'],
    ['Use the terminal to check the rules.', 'PASS states should reflect evidence, not promises.'],
  ])[station];
}
