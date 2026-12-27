import React from 'react';
import { BookButton, More } from '../../components/site/Parts';
import { TALL } from '../../components/site/settings';
import { HOUSE, NIGHT, NUMBERS, ROOMS, type Room } from './rooms';

/* The house: seven rooms under the first screen, one rope through all of them. Plain markup (see HomeView).
   Every room is complete without films: the picture shows him with the job done. house.ts lets him travel. */
const Words: React.FC<{ r: Room }> = ({ r }) => (
  <div className="tell">
    {r.num && <p className="num">{r.num}</p>}
    {r.id === 'result' ? <h2><b id="count">12</b> {r.title}</h2> : <h2>{r.title}</h2>}
    <p className="say2">{r.text}</p>
    {r.points && <ul>{r.points.map(p => <li key={p}>{p}</li>)}</ul>}
    {r.id === 'result' && <>
      <dl>{NUMBERS.map(([n, a, b]) => <div key={n}><dt>{n}</dt><dd><span className="hide">before </span>{a}<i aria-hidden="true" /><span className="hide"> with us </span><b>{b}</b></dd></div>)}</dl>
      <p className="tiny">One client, in one market. Your results will be different.</p>
    </>}
    {r.id === 'call' && <div className="acts"><BookButton /></div>}
    {r.link && <More to={r.link[0]}>{r.link[1]}</More>}
  </div>
);

const House: React.FC = () => (
  <div className="house" id="house">
    {ROOMS.map(r => (
      <section key={r.id} className={`room r-${r.id}${r.light ? ' lit' : ''}`} data-room={r.id} id={r.id === 'lobby' ? 'jobs' : r.id === 'result' ? 'proof' : undefined}>
        <Words r={r} />
        <div className="set">
          <picture>
            <source media={TALL} srcSet={`${HOUSE}/${r.id}-p.webp`} width={1290} height={1421} />
            <img src={`${HOUSE}/${r.id}-w-1920.webp`} srcSet={`${HOUSE}/${r.id}-w-1920.webp 1920w, ${HOUSE}/${r.id}-w-2880.webp 2880w`} sizes="100vw" width={1920} height={1200} alt={r.alt} loading="lazy" decoding="async" />
          </picture>
          <div className="shots" aria-hidden="true" />
          {r.id === 'replies' && <div className="late" role="img" aria-label={`Example chat at 11:04 in the evening. ${NIGHT.map((t, i) => (i % 2 ? 'Reply: ' : 'Customer: ') + t).join(' ')}`}><span>Example chat, 11:04 pm</span>{NIGHT.map((t, i) => <p key={t} className={i % 2 ? 'us' : 'them'}>{t}</p>)}</div>}
          <button className="rest" aria-label="Pause the moving pictures" aria-pressed="false" />
        </div>
      </section>
    ))}
  </div>
);
export default House;
