'use client';

import {track} from './analytics';
import {useState} from 'react';
import Link from 'next/link';
import styles from './service-guide.module.css';

export type Choice = {id:string; title:string; problem:string; check:string; output:string; action:string};

export function ServiceChoice({choices}:{choices:Choice[]}) {
  const [selected,setSelected]=useState(choices[0].id);
  const current=choices.find(item=>item.id===selected) ?? choices[0];
  return <div className={styles.selector}>
    <label htmlFor="business-problem">Which sounds most like your business?</label>
    <select id="business-problem" value={current.id} onChange={event=>{setSelected(event.target.value);track("service_problem_select",{service:event.target.value});}}>
      {choices.map(item=><option key={item.id} value={item.id}>{item.problem}</option>)}
    </select>
    <div aria-live="polite" aria-atomic="true" className={styles.result}>
      <span className="kicker">Suggested starting point</span>
      <h2>{current.title}</h2>
      <p>{current.check}</p>
      <p><strong>What you get</strong> {current.output}</p>
      <Link className="button" data-discovery href={'/book-discovery?service='+current.id}>{current.action} ↗</Link>
    </div>
  </div>;
}
