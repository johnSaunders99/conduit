import {useLayoutEffect} from 'react';
import {loadAppChunk} from '../lib/chunkRecovery';
import {settingsUpdate} from '../db';
import {scripts,type Script} from '../lib/hans/labels';

export function useDisplayScript(script:Script,notice:(s:string)=>void){
  useLayoutEffect(()=>{
    if(script!=='hans')return;
    const html=document.documentElement;html.dataset.scriptPending='';let live=true,restore:(()=>void)|undefined;
    void loadAppChunk(()=>import('../lib/hans/dom'),false).then(({displayHans})=>{
      if(live)restore=displayHans(document.getElementById('root')!);
    }).catch(()=>{if(live)notice('簡體字典未能載入，暫時顯示繁體。請重新載入再試。')})
      .finally(()=>{if(live)delete html.dataset.scriptPending});
    return ()=>{live=false;delete html.dataset.scriptPending;restore?.()};
  },[script,notice]);
}
export function ScriptSwitch({value}:{value:Script}){
  return <div className="script-bar"><button type="button" className="script-switch" aria-label="簡體中文顯示" aria-pressed={value==='hans'}
    onClick={()=>void settingsUpdate({script:value==='hans'?'hant':'hans'})}>
    <span data-keep-hant lang="zh-Hant" className={value==='hant'?'selected':''}>{scripts.hant.short}</span><span aria-hidden="true">／</span><span data-keep-hant lang="zh-Hans" className={value==='hans'?'selected':''}>{scripts.hans.short}</span>
  </button></div>;
}
