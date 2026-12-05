import {rowTerms,pinned} from './rules';
import forms from 'virtual:conduit-search-forms';
// Taiwan phrases are folded before individual characters. Fold again at the
// character level because OpenCC's reverse phrase table uses Traditional targets.
const pairs=new Map<string,string>(),chars=new Map<string,string>();
for(const entry of forms.split('|')){const [a,b]=entry.split(' ');if(a&&b)([...a].length===1?chars:pairs).set(a,b)}
for(const [a,b] of Object.entries({...pinned,'欄位':'字段','栏位':'字段','資料列':'数据行','命令列':'命令行','鏈結串列':'链表'}))pairs.set(a,b);
const pattern=new RegExp([...pairs.keys()].sort((a,b)=>b.length-a.length).map(v=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gu');
const cache=new Map<string,string>();
export function foldSearch(s:string){let v=cache.get(s);if(v!==undefined)return v;
  // The display writes Mainland 账 for 帳; fold it to the same character as the table's 帐.
  const charFold=(part:string)=>[...part].map(c=>c==='账'?'帐':chars.get(c)??c).join('');
  const spelling=(part:string)=>charFold(part.replace(pattern,k=>pairs.get(k)!));
  const tw=[...s].some(c=>chars.has(c)&&chars.get(c)!==c);
  // Text without Traditional-only characters is what the learner typed from the Simplified
  // screen: it is already Mainland wording. Running the Taiwan phrase table over it again
  // would turn 文件 into 文档 and 程序 into 进程, so it could never match what is displayed.
  v=(tw?rowTerms(s,undefined,spelling):charFold(s)).toLowerCase();
  if(cache.size>=5000)cache.clear();cache.set(s,v);return v;
}
