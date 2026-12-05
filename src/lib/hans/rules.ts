// Data-engineering senses that OpenCC's general Taiwan→Mainland phrase table gets wrong
// (director review 2026-12-05, checked against every occurrence in content): 離線 is 离线
// (离线数仓, not 脱机), 批次 stays 批次 (not 批量), 核心 is a core (not 内核), 擷取 is ETL 抽取,
// 檢視表 is a 视图, 游標 a SQL 游标, 大數據機制 is not a 调制解调器. Shared by display and search.
export const pinned:Record<string,string>={
  '查詢':'查询','指標':'指标','序列化':'序列化','序列':'序列','儲存':'存储',
  '執行緒':'线程','多執行緒':'多线程','可執行檔':'可执行文件','執行檔':'可执行文件','執行':'执行','計畫':'计划',
  '離線':'离线','批次':'批次','向量':'向量','核心':'核心','單核心':'单核','類比':'类比',
  '擷取':'抽取','實體化檢視表':'物化视图','實體化檢視':'物化视图','檢視表':'视图',
  '游標':'游标','過載':'过载','數據機':'数据机','遮蔽':'遮蔽','存檔':'存档','紀錄':'记录',
  '預設':'默认','複製':'复制','啟用':'启用','去正規化':'反规范化','正規化':'规范化',
};
export const pinnedPattern=new RegExp('('+Object.keys(pinned).sort((a,b)=>b.length-a.length).join('|')+')','u');
// Longest lexical units first. Match the *source* once: a new 列 from 欄 must never
// become a row. Targets are final Mainland terms, not input to another phrase rule.
const groups: [string, string, string][] = [
  ['navigation bar','導覽列','导航栏'], ['status bar','狀態列','状态栏'],
  ['field', '欄位', '字段'], ['address bar','位址列|地址欄','地址栏'], ['command line','命令列|指令列','命令行'],
  ['interface bar','(?<![左右兩])側欄(?!位|名|值|數)','侧栏'], ['input box','(?<=離開)輸入欄','输入栏'],
  ['linked list','鏈結串列|鏈結列表','链表'], ['list type','串列','列表'], ['queue','佇列|隊列','队列'], ['array','陣列','数组'],
  ['serialization','序列化','序列化'], ['sequence','(?<!依|次|排|升|降|順)序列(?!表)','序列'], ['ordering','排列','排列'],
  ['tie','並列|併列','并列'], ['series','系列','系列'], ['row/column','(?<!現|執)行列|欄列(?![在出入成為])','行列'],
  ['list noun','列表(?!示|達|現)','列表'], ['column store','列式','列式'], ['hash table','散列表','散列表'],
  ['print','列印','打印'], ['enumerate','列舉','枚举'], ['data row','資料列','数据行'],
  ['row group','列群組','行组'], ['linked adjacency list','鄰接串列','邻接表'],
  ['forefront','(?<!目|當|先|之)前列(?!檔)','前列'], ['number sequence','(?<=排序的)數列','数列'],
];
const token = new RegExp(groups.map(([,p])=>'('+p+')').concat('欄','列').join('|'),'gu');
// Syntactic uses of the verb 列. Look on *both* sides: 留下列數 is a row count,
// not 下列; 輸入列 is an input row, not 入列 (enqueue); 一列表示 is not 列表.
function sense(before:string,after:string):[string,string]{
  if (/(?:證明|平手)$/.test(before))return ['row across word boundary','行'];
  if (/^(?:好三筆|下一個壓測假設|下屬|下輸入|到它)/.test(after))return ['listing imperative','列'];
  if (/^(?:欄名|欄，)/.test(after)&&/(?:依序|次序)$/.test(before))return ['list columns','列出'];
  if (/^(?:出(?!現)|出現行|入(?!選)|到驗收|檔|清單|清楚|兩個|明(?:改名|可回放))/.test(after))return ['listing complement','列'];
  if (/(?:只|另|明|手|先|再|所|不|條|分別|重新|依序|次序|被誤|仍|之前)$/.test(before))return ['listing adverb','列'];
  if (/(?:也要|都要|不要|題目要|報表要|決定要|目標職|職缺|公告|還|可|會)$/.test(before)&&!/^數大於/.test(after))return ['listing modal','列'];
  if (/^成(?:群組|未知|個人|接手| |$)|^為(?:缺口|異常|放行|已驗)|^在(?:編輯器| SELECT|最後|商品表|未歸類)/.test(after))return ['listing predicate','列'];
  if (/下$/.test(before)&&!/(?:留下|寫下|記下)$/.test(before))return ['following','列'];
  if (/入$/.test(before)&&!/(?:輸入|登入|寫入|插入|載入|加入|傳入|讀入|匯入)$/.test(before))return ['enqueue','列'];
  if (/^帳/.test(after)||/^(?:一次|一筆)/.test(after)&&/(?:重複|多|單獨|會|各|只)$/.test(before))return ['itemize / separately list','列'];
  if (/^冷啟動/.test(after)&&/分$/.test(before))return ['list cold vs warm','列'];
  return ['row','行'];
}
export type CountRule=(name:string,original:string,offset:number)=>void;
export function rowTerms(text:string,observe?:CountRule,rest:(s:string)=>string=s=>s){
  let result='',last=0;
  text.replace(token,(word,...args:unknown[])=>{
    const at=args[args.length-2] as number,group=groups[args.slice(0,groups.length).findIndex(x=>x!==undefined)];
    const [kind,target]=group?[group[0],group[2]]:
      word==='欄'?['column','列']:sense(text.slice(Math.max(0,at-12),at),text.slice(at+1,at+13));
    observe?.(kind,word,at);result+=rest(text.slice(last,at))+target;last=at+word.length;return word;
  });
  return result+rest(text.slice(last));
}
