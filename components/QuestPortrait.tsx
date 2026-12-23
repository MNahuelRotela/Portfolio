"use client";

type Props = {
  expression?: 'idle'|'curious'|'smile'|'concern';
  speaking?: boolean;
  animated?: boolean;
  inviting?: boolean;
  className?: string;
};

// Each pose is an independent image. The mouth animation never samples an atlas.
export default function QuestPortrait({expression='idle',speaking=false,animated=false,inviting=false,className=''}:Props) {
  return <span aria-hidden="true" className={`quest-portrait ${speaking?'portrait-speaking':''} ${inviting?'portrait-inviting':''} ${className}`} data-expression={expression}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="portrait-base" src={`/quest/portraits/${expression}.webp`} width={96} height={96} alt="" draggable={false}/>
    {animated&&<span className="portrait-mouth" aria-hidden="true">{(['talk-closed','talk-open','talk-round'] as const).map(pose=>
      // eslint-disable-next-line @next/next/no-img-element
      <img key={pose} src={`/quest/portraits/${pose}.webp`} className={`mouth-frame ${pose}`} alt="" width={96} height={96} draggable={false}/>)}</span>}
  </span>;
}
