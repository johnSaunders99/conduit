import {characters,toHans,quotedNotation} from './convert';
import {selectNote} from './notation';
import {exceptLiterals} from './literals';
const attrs=['title','aria-label','placeholder','alt','label'];
const keep='code,pre,kbd,samp,script,style,.cm-editor,[data-keep-hant],[contenteditable]:not([contenteditable="false"])';
const meta=['data-keep-hant','data-sql-literals','data-lesson','data-hans-orthography','contenteditable','class'];
type Convert=(s:string)=>string;
// Disconnect for our writes. Every incoming record then belongs to the app/browser,
// even when React's *new original* happens to equal yesterday's translated value.
export function displayHans(root:HTMLElement){
  const doc=root.ownerDocument, saved=new Map<Node,Map<string,string>>(),originalLang=doc.documentElement.lang;
  const observer=new doc.defaultView!.MutationObserver(flush),cache=new Map<string,string>(),literalCache=new Map<string,Convert>();
  function read(n:Node,k:string){return k?(n as Element).getAttribute(k):n.nodeValue}
  function write(n:Node,k:string,v:string){if(k)(n as Element).setAttribute(k,v);else n.nodeValue=v}
  function forget(n:Node,k:string){const m=saved.get(n);m?.delete(k);if(!m?.size)saved.delete(n)}
  function restore(n:Node){for(const [k,v] of saved.get(n)??[])if(read(n,k)!==v)write(n,k,v);saved.delete(n)}
  function restoreTree(n:Node){restore(n);const walker=doc.createTreeWalker(n,5);while(walker.nextNode())restore(walker.currentNode)}
  function plain(s:string){let v=cache.get(s);if(v===undefined){v=toHans(s,'hant');if(cache.size>=4096)cache.clear();cache.set(s,v)}return v}
  const notation=(s:string)=>Object.hasOwn(selectNote,s)?quotedNotation(selectNote[s]):plain(s);
  function apply(n:Node,k:string,convert:Convert){
    const current=read(n,k);if(current===null)return;
    const map=saved.get(n),source=map?.get(k)??current;
    if(!map?.has(k)&&!/[\u3400-\u9fff\uf900-\ufaff]/u.test(source))return;
    const value=convert(source);
    if(value===source)forget(n,k);else if(!map?.has(k)){const m=map??new Map();m.set(k,source);saved.set(n,m)}
    if(value!==current)write(n,k,value);
  }
  function scope(el:Element,inherit:Convert):Convert{
    const spec=el.getAttribute('data-sql-literals');if(spec){let fn=literalCache.get(spec);if(!fn){const values:string[]=JSON.parse(spec);fn=s=>exceptLiterals(s,values,plain);literalCache.set(spec,fn)}return fn}
    // Marked text is already Mainland wording in Traditional characters (glossary `cn`):
    // convert characters only, or the Taiwan phrase table re-translates it (文件 → 文档).
    if(el.hasAttribute('data-hans-orthography'))return characters;
    if(el.localName==='blockquote'&&el.closest('[data-lesson="sq-read-01"]'))return notation;
    return inherit;
  }
  function walk(n:Node,fn:Convert){
    if(n.nodeType===3){apply(n,'',fn);return}if(n.nodeType!==1)return;
    const el=n as Element;if(el.matches(keep)){restoreTree(n);return}
    for(const k of attrs)if(el.hasAttribute(k))apply(n,k,plain);
    if(el.localName==='input'||el.localName==='textarea')return;
    fn=scope(el,fn);for(let child=n.firstChild;child;child=child.nextSibling)walk(child,fn);
  }
  function update(n:Node){
    const parent=n.parentElement;if(parent?.closest(keep)||(n.nodeType===3&&parent?.closest('textarea,input')))return restoreTree(n);
    const ancestor=parent?.closest('[data-sql-literals],[data-hans-orthography],[data-lesson="sq-read-01"] blockquote');
    walk(n,ancestor?scope(ancestor,plain):plain);
  }
  function watch(){
    observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeOldValue:true,attributeFilter:[...attrs,...meta]});
    observer.observe(doc.head,{subtree:true,childList:true,characterData:true});
  }
  function flush(records:MutationRecord[]){
    observer.disconnect();const branches=new Set<Node>(),removed=new Set<Node>();
    for(const r of records){
      if(r.type==='childList'){r.addedNodes.forEach(n=>branches.add(n));r.removedNodes.forEach(n=>removed.add(n));continue}
      if(r.attributeName==='class'&&/(?:^|\s)cm-editor(?:\s|$)/.test(r.oldValue??'')===(r.target as Element).classList.contains('cm-editor'))continue;
      if(!meta.includes(r.attributeName??''))forget(r.target,r.attributeName??'');branches.add(r.target);
    }
    const title=doc.querySelector('head > title');for(const n of removed)if(!root.contains(n)&&!title?.contains(n))restoreTree(n);
    for(const n of branches){let p=n.parentNode;while(p&&!branches.has(p))p=p.parentNode;if(!p&&(root.contains(n)||title?.contains(n)))update(n)}
    watch();
  }
  walk(root,plain);const title=doc.querySelector('head > title');if(title)walk(title,plain);doc.documentElement.lang='zh-Hans';watch();
  return ()=>{flush(observer.takeRecords());observer.disconnect();for(const n of saved.keys())restore(n);doc.documentElement.lang=originalLang};
}
