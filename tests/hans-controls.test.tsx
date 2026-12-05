// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import React from 'react';
import {createRoot} from 'react-dom/client';
import {useLiveQuery} from 'dexie-react-hooks';
import {MemoryRouter} from 'react-router-dom';
import {expect,it,vi} from 'vitest';
import {db,readData} from '../src/db';
import {defaults} from '../src/lib/model';
import {ScriptSwitch,useDisplayScript} from '../src/ui/ScriptSwitch';
import Settings from '../src/features/settings/Settings';
import {Context} from '../src/ui/context';
import {assembleCatalog} from '../src/content/catalog';
import {inspect} from '../tools/content.mjs';
const r=inspect('fixtures/content'),cat=assembleCatalog(r.index,r.deck,r.sql,r.glossary),notice=vi.fn();
function Harness(){const data=useLiveQuery(readData,[]),s=data?.settings[0]??defaults;useDisplayScript(s.script,notice);
 return data?<Context.Provider value={{cat,s,data,day:'2026-12-05',done:new Set(),notify:notice}}><ScriptSwitch value={s.script}/><Settings/></Context.Provider>:null}
it('switches through both controls without remounting and re-applies a saved preference on startup',async()=>{
 document.body.innerHTML='<div id="root"></div>';document.documentElement.lang='zh-Hant';const host=document.getElementById('root')!;
 vi.stubGlobal('fetch',async()=>({ok:false,status:404}));const mount=()=>{const root=createRoot(host);root.render(<MemoryRouter future={{v7_startTransition:true,v7_relativeSplatPath:true}}><Harness/></MemoryRouter>);return root};let root=mount();
 try{await vi.waitFor(()=>expect(host.querySelector('.script-switch')).not.toBeNull());
  const toggle=host.querySelector<HTMLButtonElement>('.script-switch')!,select=host.querySelector<HTMLOptionElement>('option[value="hans"]')!.parentElement as HTMLSelectElement;
  expect(toggle.getAttribute('aria-pressed')).toBe('false');toggle.focus();expect(document.activeElement).toBe(toggle);toggle.click();
  await vi.waitFor(()=>expect(document.documentElement.lang).toBe('zh-Hans'));expect(select.value).toBe('hans');expect(toggle).toBe(host.querySelector('.script-switch'));
  expect([...select.options].map(o=>o.textContent)).toEqual(['繁體中文','简体中文']);await vi.waitFor(()=>expect(host.textContent).toContain('画面的「行」会念成「列」'));
  expect((await db.settings.get('main'))?.script).toBe('hans');root.unmount();root=mount();await vi.waitFor(()=>expect(document.documentElement.lang).toBe('zh-Hans'));
  const next=host.querySelector<HTMLOptionElement>('option[value="hans"]')!.parentElement as HTMLSelectElement;next.value='hant';next.dispatchEvent(new Event('change',{bubbles:true}));
  await vi.waitFor(()=>expect(document.documentElement.lang).toBe('zh-Hant'));expect(host.querySelector('.script-switch')?.getAttribute('aria-pressed')).toBe('false');expect(host.textContent).toContain('外觀');expect((await db.settings.get('main'))?.script).toBe('hant');expect(notice).not.toHaveBeenCalled();
 }finally{root.unmount();vi.unstubAllGlobals()}
});
