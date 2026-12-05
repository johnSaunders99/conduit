// Scan SQL tokens, not natural-language quotes. Skip identifiers/comments and decode
// doubled apostrophes; only Han literals need a display guard. Never evaluate the SQL.
export function sqlLiterals(solution:string):string[]{
  const values=new Set<string>();
  for(const [token] of solution.matchAll(/--[^\n]*|\/\*[\s\S]*?\*\/|"(?:""|[^"])*"|'(?:''|[^'])*'/g)){
    if(token.startsWith("'")&&/\p{Script=Han}/u.test(token))values.add(token.slice(1,-1).replaceAll("''","'"));
  }
  return [...values].sort((a,b)=>b.length-a.length);
}
export function exceptLiterals(text:string,values:readonly string[],convert:(s:string)=>string):string{
  if(!values.length)return convert(text);
  const pattern=values.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
  return text.split(new RegExp('('+pattern+')','gu')).map((s,i)=>i%2?s:convert(s)).join('');
}
