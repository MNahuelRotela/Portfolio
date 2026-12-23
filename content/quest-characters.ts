import type { Language } from './portfolio';

export type QuestCharacter = 'sofi'|'nahue'|'backend'|'trainee';
type Character = {name:string;role:string;lines:[string[],string[],string[]];anchor:string};
export const characterCopy:Record<Language,Record<QuestCharacter,Character>> = {
  es:{
    sofi:{name:'Sofi',role:'Guía del estudio',anchor:'#ai-workflow',lines:[
      ['¡Hola! Empecemos por entender la regla. No hace falta resolver todo de una.','Te acompaño por los cinco puestos. Si querés, Auto hace el recorrido por vos.'],
      ['Mirá el monitor: nos avisa qué queda pendiente. Una decisión a la vez.','Si algo no cierra, revisá el contexto. Mejor corregir ahora que en producción.'],
      ['¡Lo logramos! La entrega tiene evidencia. Eso merece un café.','El deploy está a salvo. El único incidente pendiente es el plato del gato.']]},
    nahue:{name:'Nahue',role:'Tech Lead hands-on',anchor:'#experience',lines:[
      ['Antes de implementar me gusta entender el problema y acordar qué significa terminar.','Mi trabajo no es solo escribir código: también ayudo a que el equipo tome buenas decisiones.'],
      ['Estoy repartiendo contexto, riesgos y tareas. La revisión sigue siendo nuestra responsabilidad.','Prefiero una regla verificable a una solución impresionante que nadie pueda mantener.'],
      ['El release salió porque el equipo resolvió el problema, no porque alguien hizo todo solo.','Ahora toca observar el sistema. Entregar no es lo mismo que olvidarse del producto.']]},
    backend:{name:'Backend',role:'Especialista en servicios',anchor:'#case-03',lines:[
      ['Me ocupo de los contratos de datos, la API y los procesos asíncronos.','Un worker permite que las exportaciones pesadas no bloqueen la interfaz.'],
      ['Estoy revisando el contrato del worker y los reintentos. Un fallo tiene que ser recuperable.','Voy a contrastar el diff con las invariantes. No alcanza con que compile.'],
      ['Los checks están verdes. El proceso queda observable y podemos rastrear el resultado.','El usuario puede seguir trabajando mientras procesamos. Ese es el objetivo.']]},
    trainee:{name:'Dev en formación',role:'Desarrollo y aprendizaje',anchor:'#experience',lines:[
      ['Voy a reproducir el problema con datos ficticios. Primero necesito entender la regla.','Si encuentro un caso raro, lo documento para revisarlo con el equipo.'],
      ['Un céntimo de diferencia puede revelar un invariante mal aplicado. Voy a aislarlo.','Nahue me dejó una pista en vez de resolverme todo. Ahora puedo seguir investigando.'],
      ['¡Encontré el error! Dejé una prueba para que no vuelva a aparecer.','Entendí el porqué del cambio, no solo el código. Próximo desafío, allá vamos.']]},
  },
  en:{
    sofi:{name:'Sofi',role:'Studio guide',anchor:'#ai-workflow',lines:[
      ['Hi! Let’s understand the rule first. We don’t need to fix everything at once.','I’ll guide you through the five desks. Auto can take you through the story.'],
      ['Check the monitor for remaining tasks. One decision at a time.','If something doesn’t add up, revisit the context. Better now than in production.'],
      ['We did it! The release has evidence. That deserves a coffee.','The deploy is safe. The only remaining incident is the cat’s food bowl.']]},
    nahue:{name:'Nahuel',role:'Hands-on Tech Lead',anchor:'#experience',lines:[
      ['Before implementation, I like to understand the problem and agree what done means.','I don’t just write code. I help the team make good decisions.'],
      ['I’m allocating work, context and risk. We retain responsibility for review.','I prefer a testable rule to an impressive solution no one can maintain.'],
      ['The release worked because the team solved the problem, not because one person did everything.','Now we observe the system. Delivery doesn’t mean forgetting the product.']]},
    backend:{name:'Backend',role:'Service specialist',anchor:'#case-03',lines:[
      ['I work on data contracts, APIs and asynchronous processing.','A worker keeps heavy exports from blocking the interface.'],
      ['I’m reviewing worker contracts and retries. Failures must be recoverable.','I’ll check the diff against the invariants. Compiling isn’t enough.'],
      ['The checks are green. The process is observable and the result is traceable.','The user can keep working while we process the export. That’s the goal.']]},
    trainee:{name:'Developer in training',role:'Development and learning',anchor:'#experience',lines:[
      ['I’ll reproduce the issue using synthetic data. First I need to understand the rule.','If I find an unusual case, I’ll document it for the team to review.'],
      ['A cent of difference might reveal a misplaced invariant. I’ll isolate it.','Nahuel gave me a clue instead of fixing everything for me. Now I can investigate.'],
      ['Found it! I added a test so the issue doesn’t come back.','I understood why the change was needed, not just the code. On to the next challenge!']]},
  },
};
