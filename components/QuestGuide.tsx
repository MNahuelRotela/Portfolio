"use client";

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Language } from '../content/portfolio';
import { questCopy } from '../content/quest';
import { faq, categories, categoryLabels, findAnswer, suggestQuestion } from '../content/quest-faq';

type Message = { question: string; answer: string };
export default function QuestGuide({ language, home, cv, onClose }: { language: Language; home: string; cv: string; onClose: () => void }) {
  const t = questCopy[language];
  const es = language === 'es';
  const [category, setCategory] = useState<(typeof categories)[number]>('profile');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [lastSuggestion,setLastSuggestion] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  useEffect(() => { const el=dialog.current; if(el&&!el.open) el.showModal(); return () => { if(el?.open) el.close(); }; }, []);
  useEffect(() => { if(transcript.current) transcript.current.scrollTop=transcript.current.scrollHeight; }, [messages]);
  function ask(question: string, answer?: string) {
    const q=question.trim().slice(0,200);
    if(!q) return;
    setMessages(old=>[...old.slice(-9),{question:q,answer:answer??findAnswer(q,language)??t.noMatch}]);
    setInput('');
  }
  function submit(e: FormEvent) { e.preventDefault(); ask(input); }
  function suggest(){const q=suggestQuestion(language,lastSuggestion);setLastSuggestion(q);setInput(q);}
  function close() { dialog.current?.close(); onClose(); }
  return <dialog ref={dialog} className="quest-dialog" onCancel={e=>{e.preventDefault();close();}} aria-labelledby="guide-title">
    <div className="guide-header">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/quest/nahuel-avatar.webp" width="44" height="97" alt="" />
      <div><h2 id="guide-title">{t.ask}</h2><p>{t.askIntro}</p></div><button autoFocus className="quest-icon" onClick={close} aria-label={t.close}>×</button>
    </div>
    <div className="guide-inner">
      <div className="guide-categories" aria-label={t.suggestions}>{categories.map((id,i)=><button type="button" key={id} aria-pressed={category===id} onClick={()=>setCategory(id)}>{categoryLabels[language][i]}</button>)}</div>
      <div className="guide-prompts">{faq.filter(item=>item[0]===category).map(item=><button type="button" key={item[2]} onClick={()=>ask(item[es?2:3],item[es?4:5])}>{item[es?2:3]}</button>)}</div>
      <div className="guide-transcript" ref={transcript} role="log" aria-live="polite" aria-label={es?'Conversación':'Conversation'} tabIndex={0}>
        <p className="guide-message">{t.welcome}</p>{messages.map((m,i)=><div key={i}><p className="guide-question">{m.question}</p><p className="guide-message">{m.answer}</p></div>)}
      </div>
      <form className="guide-form" onSubmit={submit}><label htmlFor="guide-question">{t.question}</label><button type="button" className="guide-dice" onClick={suggest} aria-label={es?"Sugerir pregunta":"Suggest a question"}>{"\uD83C\uDFB2"} {es?"Sugerir pregunta":"Suggest a question"}</button><div><input id="guide-question" value={input} onChange={e=>setInput(e.target.value)} maxLength={200} placeholder={t.placeholder} autoComplete="off"/><button className="quest-primary" disabled={!input.trim()}>{t.send}</button></div></form>
      <div className="guide-links"><a href={cv} download>{t.cv} ↓</a><a href={`${home}#contact`}>{es?'Contacto':'Contact'} ↗</a><button type="button" onClick={()=>{setMessages([]);setInput('');}}>{t.clear}</button></div>
    </div>
  </dialog>;
}
