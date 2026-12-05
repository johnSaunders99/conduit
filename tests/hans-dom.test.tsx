// @vitest-environment jsdom
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import MarkdownIt from 'markdown-it';
import {markLesson} from '../tools/speech.mjs';
import {readFileSync} from 'node:fs';
import {it,expect} from 'vitest';
import {displayHans} from '../src/lib/hans/dom';
import {Grid} from '../src/features/sql/Grid';

it('converts React updates before the next frame and restores the latest exact originals without replacing nodes',async()=>{
  Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true});
  document.body.innerHTML='<main></main>';document.title='數據課程';document.documentElement.lang='zh-Hant';
  const host=document.querySelector('main')!,root=createRoot(host),render=async(text:string)=>{await act(async()=>root.render(<>
    <h1 title={text} aria-label={text}>{text}</h1><a href="#section-3">到課程</a>
    <span id="section-3" className="sg" data-sg="44">先看欄位，一列即可。</span>
    <img alt="選擇欄位"/><input placeholder="搜尋欄位" defaultValue="學員寫的欄位"/><textarea placeholder="練習筆記" defaultValue="我的欄位"/>
    <code>欄位</code><pre>列數</pre><kbd>簡體</kbd><samp>查詢</samp><span data-keep-hant>港灣</span><div className="cm-editor">未登記</div>
    <Grid result={{columns:[{name:'欄名',type:'VARCHAR'}],rows:[['茶飲']]}} ms={3}/>
    <section data-sql-literals='["茶飲","包裝"]'>先選「包裝」或茶飲，再取欄位。</section>
    <select defaultValue="欄位"><option value="欄位">欄位</option></select></>))};
  await render('每列取兩欄');const span=host.querySelector('.sg')!,textNode=span.firstChild,restore=displayHans(host);
  try{
    expect(host.querySelector('h1')?.outerHTML).toContain('title="每行取两列" aria-label="每行取两列">每行取两列');
    expect(document.title).toBe('数据课程');expect(host.querySelector('img')?.alt).toBe('选择字段');expect(host.querySelector('input')?.placeholder).toBe('搜索字段');expect(host.querySelector('input')?.value).toBe('學員寫的欄位');expect(host.querySelector('textarea')?.value).toBe('我的欄位');expect(host.querySelector('textarea')?.placeholder).toBe('练习笔记');
    expect(host.querySelector('select')?.value).toBe('欄位');expect(host.querySelector('option')?.textContent).toBe('字段');
    expect(Array.from(host.querySelectorAll('code,pre,kbd,samp,[data-keep-hant]:not(table),.cm-editor')).map(e=>e.textContent)).toEqual(['欄位','列數','簡體','查詢','港灣','未登記']);
    expect(host.querySelector('td')?.textContent).toBe('茶飲');expect(host.querySelector('th')?.textContent).toBe('欄名VARCHAR');expect(host.querySelector('section')?.textContent).toBe('先选「包裝」或茶飲，再取字段。');
    expect(span.firstChild).toBe(textNode);expect(span.textContent).toBe('先看字段，一行即可。');expect(span.getAttribute('data-sg')).toBe('44');expect(host.querySelector('a')?.hash).toBe('#section-3');
    await render('欄名已變更');document.title='新的課程';let next='';await new Promise<void>(resolve=>requestAnimationFrame(()=>{next=document.title;resolve()}));expect(next).toBe('新的课程');expect(host.querySelector('h1')?.title).toBe('列名已变更');
    // Simulate React writing the exact previous translated value as a NEW original.
    await render('列名已变更');await render('新的欄位');const h=host.querySelector('h1')!;h.setAttribute('data-keep-hant','');await Promise.resolve();expect(h.title).toBe('新的欄位');h.removeAttribute('data-keep-hant');await Promise.resolve();expect(h.title).toBe('新的字段');
    h.firstChild!.nodeValue='最後更新欄'; // pending record when the learner switches back
  }finally{restore()}
  expect(host.querySelector('h1')?.textContent).toBe('最後更新欄');expect(host.querySelector('h1')?.title).toBe('新的欄位');expect(host.querySelector('textarea')?.placeholder).toBe('練習筆記');expect(span.firstChild).toBe(textNode);expect(span.textContent).toBe('先看欄位，一列即可。');expect(document.title).toBe('新的課程');expect(document.documentElement.lang).toBe('zh-Hant');await act(async()=>root.unmount());
});
it('rewrites the real SELECT callout in place and restores the same anchored read-along segments',()=>{
 const host=document.createElement('main');document.body.append(host);host.dataset.lesson='sq-read-01';
 const body=readFileSync('content/modules/sq-read/01-select.md','utf8').split(/^---\s*$/m).slice(2).join('---');
 const md=new MarkdownIt(),marked=markLesson(md.parse(body,{}),(s:string,_k:string,n:number)=>({speak:s,n}),md.utils.escapeHtml);host.innerHTML=md.renderer.render(marked.tokens,md.options,{});const original=host.innerHTML,segments=[...host.querySelectorAll('.sg')],restore=displayHans(host);
 try{const quote=host.querySelector('blockquote')!.textContent!;expect(quote).toContain('横向的一笔叫「行」');expect(quote).toContain('直向的属性叫「列」');expect(quote).toContain('把 row 叫「列」、column 叫「欄」');expect(quote).toContain('8 行、2 列');expect(quote).toContain('8 列、2 欄');expect([...host.querySelectorAll('.sg')].every((n,i)=>n===segments[i])).toBe(true)}finally{restore()}
 expect(host.innerHTML).toBe(original);host.remove();
});
