"use client";

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Language } from '../content/portfolio';
import { questCopy } from '../content/quest';
import { faq, categories, categoryLabels, findAnswer, suggestQuestion } from '../content/quest-faq';
import QuestPortrait from './QuestPortrait';

type Message = { question: string; answer: string };
export default function QuestGuide({ language, home, cv, onClose, onEffect }: { language: Language; home: string; cv: string; onClose: () => void; onEffect:(kind:'typing'|'dialogue'|'grab'|'chat-send'|'chat-receive')=>void }) {
  const t = questCopy[language];
  const es = language === 'es';
  const [category, setCategory] = useState<(typeof categories)[number]>('profile');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [lastSuggestion,setLastSuggestion] = useState('');
  const [replying,setReplying]=useState(false);
  const [expression,setExpression]=useState<'idle'|'smile'|'curious'|'concern'>('idle');
  const replyTimer=useRef<number|undefined>(undefined);
  const receiveTimer=useRef<number|undefined>(undefined);
  const lastTyping=useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  useEffect(() => { const el=dialog.current; if(el&&!el.open) el.showModal(); return () => { if(el?.open) el.close();window.clearTimeout(replyTimer.current);window.clearTimeout(receiveTimer.current); }; }, []);
  useEffect(() => { if(transcript.current) transcript.current.scrollTop=transcript.current.scrollHeight; }, [messages]);
  function ask(question: string, answer?: string) {
    const q=question.trim().slice(0,200);
    if(!q) return;
    const response=answer??findAnswer(q,language);
    setMessages(old=>[...old.slice(-9),{question:q,answer:response??t.noMatch}]);
    setExpression(response?'smile':'concern');
    onEffect('chat-send');window.clearTimeout(receiveTimer.current);
    receiveTimer.current=window.setTimeout(()=>onEffect('chat-receive'),240);
    window.clearTimeout(replyTimer.current);setReplying(true);
    replyTimer.current=window.setTimeout(()=>{setReplying(false);setExpression('idle');},Math.min(2200,Math.max(1250,(response??t.noMatch).length*12)));
    setInput('');
  }
  function submit(e: FormEvent) { e.preventDefault(); ask(input); }
  function suggest(){const q=suggestQuestion(language,lastSuggestion);setLastSuggestion(q);setInput(q);setExpression('curious');onEffect('grab');}
  function type(value:string){setInput(value);const now=performance.now();if(now-lastTyping.current>160){lastTyping.current=now;onEffect('typing');}}
  function close() { dialog.current?.close(); onClose(); }
  return <dialog ref={dialog} className="quest-dialog" onCancel={e=>{e.preventDefault();close();}} aria-labelledby="guide-title">
    <div className="guide-header">
      <QuestPortrait expression={expression} speaking={replying} animated className="guide-avatar"/>
      <div><small className="guide-interview-label">{es?'MINI ENTREVISTA / RECRUITING':'MINI INTERVIEW / RECRUITING'}</small><h2 id="guide-title">{t.ask}</h2><p>{es?'¿Buscás talento? Conocé mi experiencia, cómo trabajo y qué oportunidades estoy buscando.':'Looking for talent? Learn about my experience, how I work and the roles I’m looking for.'}</p><p>{t.askIntro}</p></div><button autoFocus className="quest-icon" onClick={close} aria-label={t.close}>×</button>
    </div>
    <div className="guide-inner">
      <div className="guide-categories" aria-label={t.suggestions}>{categories.map((id,i)=><button type="button" key={id} aria-pressed={category===id} onClick={()=>{setCategory(id);onEffect('grab');}}>{categoryLabels[language][i]}</button>)}</div>
      <div className="guide-prompts">{faq.filter(item=>item[0]===category).map(item=><button type="button" key={item[2]} onClick={()=>ask(item[es?2:3],item[es?4:5])}>{item[es?2:3]}</button>)}</div>
      <div className="guide-transcript" ref={transcript} role="log" aria-live="polite" aria-label={es?'Conversación':'Conversation'} tabIndex={0}>
        <p className="guide-message">{t.welcome}</p>{messages.map((m,i)=><div className="guide-exchange" key={i}><span className="guide-chat-label self">{es?'Vos':'You'}</span><p className="guide-question">{m.question}</p><span className="guide-chat-label">Nahue</span><p className="guide-message">{m.answer}</p></div>)}
      </div>
      <div className="guide-typing" aria-hidden="true">{replying?<><span className="guide-typing-dots"><i/><i/><i/></span>{es?'Nahue está respondiendo':'Nahuel is responding'}</>:es?'Conversación local · sin conexión a IA':'Local conversation · no live AI'}</div>
      <form className="guide-form" onSubmit={submit}><label htmlFor="guide-question">{t.question}</label><button type="button" className="guide-dice" onClick={suggest} aria-label={es?"Sugerir pregunta":"Suggest a question"}>{"\uD83C\uDFB2"} {es?"Sugerir pregunta":"Suggest a question"}</button><div><input id="guide-question" value={input} onChange={e=>type(e.target.value)} maxLength={200} placeholder={t.placeholder} autoComplete="off"/><button className="quest-primary" disabled={!input.trim()}>{t.send}</button></div></form>
      <div className="guide-links"><a href={cv} download>{t.cv} ↓</a><a href="mailto:nahuelmatiasrotela@gmail.com">{es?'Oportunidad laboral':'Job opportunity'} ↗</a><a href={`${home}#contact`}>{es?'Contacto':'Contact'} ↗</a><button type="button" onClick={()=>{setMessages([]);setInput('');setReplying(false);setExpression('idle');window.clearTimeout(replyTimer.current);window.clearTimeout(receiveTimer.current);}}>{t.clear}</button></div>
    </div>
  </dialog>;
}
