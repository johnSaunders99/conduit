// After npm run build: node node_modules/vite-node/vite-node.mjs tools/audit-hans.ts
// --tsv writes the full occurrence ledger only under the build-hans scratch directory.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import {JSDOM} from 'jsdom';
import MarkdownIt from 'markdown-it';
import {rowTerms} from '../src/lib/hans/rules';
import {toHans,orthography,cleanGloss} from '../src/lib/hans/convert';
import {regionalNotes,selectNote} from '../src/lib/hans/notation';
import {sqlLiterals} from '../src/lib/hans/literals';
const md=new MarkdownIt(),doc=new JSDOM('').window.document,template=doc.createElement('template');
const read=(file:string)=>fs.readFileSync(file,'utf8'),json=(file:string)=>JSON.parse(read('public/content/'+file+'.json'));
const counts=new Map<string,number>(),ledger:string[]=[],glosses=new Set<string>(),literals:string[]=[],unstable:string[]=[];
function add(key:string,text:string,kind=''){
  const hits=text.match(/[列欄]/g);if(!hits&&!text.includes('大陸'))return;
  function record(name:string,w:string,at:number){const n=w.match(/[列欄]/g)?.length??0;if(!n)return;counts.set(name,(counts.get(name)??0)+n);ledger.push([key,at,name,w,text.replace(/\s+/g,' ').trim()].join('\t'))}
  if(Object.hasOwn(regionalNotes,text))kind='regional note';
  if(kind)for(const m of text.matchAll(/[列欄]/g))record(kind,m[0],m.index!);else rowTerms(text,record);
  if(!kind){const output=toHans(text,'hant');if(output!==toHans(output))unstable.push(key+': '+text);
    const before=rowTerms(text,undefined,orthography);if(cleanGloss(before)!==before)glosses.add(key+': '+text.trim());}
}
function html(key:string,s:string){template.innerHTML=s;const walker=doc.createTreeWalker(template.content,1|4);
  while(walker.nextNode()){const n=walker.currentNode,el=n.nodeType===1?n as Element:n.parentElement;if(!el||el.closest('code,pre,kbd,samp,svg,script,style'))continue;
    if(n.nodeType===3){const text=n.nodeValue!;add(key,text,key==='sq-read-01'&&el.closest('blockquote')&&Object.hasOwn(selectNote,text)?'SELECT dialect note':'')}
    else for(const attr of ['alt','title','aria-label','placeholder'])if(el.hasAttribute(attr))add(key,el.getAttribute(attr)!);
  }}
function fields(key:string,v:unknown){
 if(Array.isArray(v)){v.forEach((x,i)=>fields(key+'/'+(x?.id??i),x));return}
 if(typeof v==='object'&&v){for(const [k,x] of Object.entries(v)){
   if(k==='solutionHtml'){html(key+'/solution',x);continue}
   if(['practice','solution','solutionCodeHtml','starter','check','setup','url','promptHtml','explainHtml'].includes(k))continue;
   if((k==='prompt'||k==='explain')&&key.startsWith('sql/exercises/'))html(key+'/'+k,md.render(String(x)));
   else fields(key+'/'+k,x);
 }return}
 if(typeof v==='string')add(key,v.replace(/`[^`]*`/g,' ⟡ '),key.startsWith('glossary/')&&/\/(cn|tw)$/.test(key)?'named regional form':'');
}
for(const file of ['index','concepts','glossary','sql'])fields(file,json(file));
for(const file of fs.readdirSync('public/content/lessons')){const b=json('lessons/'+file.slice(0,-5));html(b.id,b.html);fields(b.id+'/practice',b.practice.filter((t:any)=>t.kind!=='sql'));fields(b.id+'/labNote',b.labNote)}
html('guide',md.render(read('docs/guide.md')));
for(const r of JSON.parse(read('src/features/voice/reference/script.json')))add('recorder/'+r.id,r.text,'verbatim transcript');
function ui(dir:string){for(const d of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,d.name);if(d.isDirectory()){if(f!==path.join('src','lib','hans'))ui(f);continue}if(!/\.tsx?$/.test(f))continue;
 const sf=ts.createSourceFile(f,read(f),ts.ScriptTarget.Latest,true);function visit(n:ts.Node){if(ts.isStringLiteralLike(n)||ts.isJsxText(n)||ts.isTemplateMiddle(n)||ts.isTemplateTail(n)||ts.isTemplateHead(n))add(f+':'+(sf.getLineAndCharacterOfPosition(n.pos).line+1),n.text,ts.isJsxText(n)&&ts.isJsxElement(n.parent)&&n.parent.openingElement.attributes.properties.some(x=>ts.isJsxAttribute(x)&&x.name.getText(sf)==='data-keep-hant')?'verbatim UI':'');ts.forEachChild(n,visit)}visit(sf);
}}ui('src');
for(const ex of json('sql').exercises){const values=sqlLiterals(ex.solution);if(values.length)literals.push([ex.id,values.join(' / '),...['prompt','hints','explain'].flatMap(k=>values.filter(v=>String(ex[k]).includes(v)).map(v=>k+':'+v))].join('\t'))}
console.log(JSON.stringify({occurrences:[...counts.values()].reduce((a,b)=>a+b,0),counts:Object.fromEntries(counts),unstable,glosses:[...glosses],literals},null,2));
if(process.argv.includes('--tsv')){const dir='.cache/build-hans';fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/lie-contexts.tsv',['source\toffset\trule\tmatch\tprose',...ledger].join('\n'))}
