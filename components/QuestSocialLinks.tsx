import type { Language } from '../content/portfolio';

export default function QuestSocialLinks({language}: {language:Language}) {
  const es=language==='es';
  return <div className="quest-social-links" aria-label={es?'Redes profesionales':'Professional profiles'}>
    <a href="https://www.linkedin.com/in/nahuelrotela" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" shapeRendering="crispEdges"><path fill="#3176a2" d="M1 1h22v22H1z"/><path fill="#f3f5e8" d="M5 5h4v4H5zM5 11h4v8H5zM12 11h4v2h1v-2h3v8h-4v-5h-1v5h-3z"/></svg>LinkedIn ↗</a>
    <a href="https://github.com/MNahuelRotela" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" shapeRendering="crispEdges"><path fill="#24332d" d="M1 1h22v22H1z"/><path fill="#e8e4cf" d="M5 4h3v2h8V4h3v8h2v5h-3v2h-4v-3h-4v3H6v-2H3v-5h2z"/><path fill="#24332d" d="M7 10h3v3H7zM14 10h3v3h-3z"/></svg>GitHub ↗</a>
  </div>;
}
