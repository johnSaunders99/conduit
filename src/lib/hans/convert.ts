import {ConverterBuilder} from 'opencc-js/core';
import {configs} from 'opencc-js/preset/t2cn';
import chars from 'opencc-js/dict/TSCharacters';
import {rowTerms,pinned,pinnedPattern} from './rules';
import {regionalNotes} from './notation';
const opencc=ConverterBuilder({from:{twp:[]},to:{cn:[]},configs:{tw2sp:configs.tw2sp}})({from:'twp',to:'cn'});
const traditional=new Set(chars.split('|').map(pair=>pair.split(' ')[0]));
// Taiwan terms in explicit contrasts are quotations, not instructions to swap axes.
// OpenCC has general-purpose alternatives (查找, 指针, 串行). Pin the SQL and
// engineering meanings without letting the phrase converter consume them again.
// Every 帳 in this curriculum is an account or ledger (對帳, 入帳, 帳號); Mainland writes 账, not 帐.
const ledger=(s:string)=>s.replace(/(?<![蚊营])帐(?![篷幕])/gu,'账');
export const orthography=(s:string)=>ledger(s.split(pinnedPattern).map((v,i)=>i%2?pinned[v]:opencc(v)).join(''));
// A Taiwan-term gloss (「台灣也稱滾動視窗」) quotes Taiwan wording: convert its characters only,
// or the phrase table turns it into the Mainland term it is contrasting with.
const charMap=new Map(chars.split('|').map(pair=>pair.split(' ')).filter(pair=>pair[1]).map(([a,b])=>[a,b] as [string,string]));
const taiwanGloss=/(台灣(?:亦|也|常|多)?稱[^，；、。（）]+)/u;
export const characters=(s:string)=>ledger([...s].map(c=>charMap.get(c)??c).join(''));
const quoteTaiwan=(s:string)=>{const [,lead,term]=/^(台灣(?:亦|也|常|多)?稱)(.*)$/u.exec(s)!;return orthography(lead)+characters(term)};
export const quotedNotation=(s:string)=>s.split('欄').map(orthography).join('欄');
const regional=new Map<string,string>();
for(const [source,note] of Object.entries(regionalNotes)){const result=quotedNotation(note);regional.set(source,result);regional.set(result,result)}
export function cleanGloss(s:string){return s.replace(/（([^（）]*?)[，；](?:中国)?大陆(?:也|常)?称([^，；（）]+)）/g,(all,en:string,term:string,at:number)=>s.slice(0,at).endsWith(term)?'（'+en+'）':all)}
// Unknown-script text may already be Mainland. In particular 一列 is both the
// requested output of 一欄 and a Taiwan spelling of 一行. Only the original's
// provenance can settle that collision. All app-owned DOM strings have provenance.
export function toHans(s:string,source:'auto'|'hant'='auto'):string{
  if(!/\p{Script=Han}/u.test(s))return s;
  const note=regional.get(s);if(note!==undefined)return note;
  if(source==='auto'&&![...s].some(c=>traditional.has(c)))return s;
  return cleanGloss(s.split(taiwanGloss).map((part,i)=>i%2?quoteTaiwan(part):rowTerms(part,undefined,orthography)).join(''));
}
