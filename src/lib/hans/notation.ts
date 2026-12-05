// Replace only the wording, not the original sentence elements or their audio IDs.
// These variants use ordinary Traditional spelling; quoted terms specify their own dialect.
export const selectNote:Record<string,string>={
  '同一個「列」在兩地可能指不同方向。':'簡體模式採用大陸用法。',
  ' 渠成沿用台灣用法：橫向的一筆是「列」（row，也稱資料列或紀錄），直向的屬性是「欄」（column，也稱欄位）。':' 橫向的一筆叫「行」（row）；直向的屬性叫「列」（column，也稱字段）。',
  '中國大陸的教材常把 row 稱為「行」或「記錄」，把 column 稱為「列」或「字段」。':'台灣教材、渠成的繁體模式與朗讀把 row 叫「列」、column 叫「欄」。',
  '例如這張價目表有 8 筆商品、2 個屬性：在渠成是 ':'例如這張價目表有 8 筆商品、2 個屬性：簡體模式寫作 ',
  '8 列、2 欄':'8 行、2 列','，用大陸題目的說法是 ':'，繁體模式與朗讀用的是 ','8 行、2 列':'8 列、2 欄',
  '看見「列」時，先問是在數幾筆，還是在數幾個欄位。':'遇到不同教材，先確認說的是紀錄數還是屬性數。',
};
export const regionalNotes:Record<string,string>={
  '同一屬性的一整欄，例如價格。大陸教材常稱「列」或「字段」。':'同一屬性的一整列，例如價格。也稱字段。',
  '一筆橫向紀錄。大陸教材常稱「行」或「記錄」，其中「列」通常表示欄。':'一筆橫向記錄。行表示記錄，列表示屬性。',
  '渠成以「列」表示一筆紀錄（row），「欄」表示一個屬性（column）。中國大陸的題目常用「行」和「列」：同一張表，這裡寫「8 列、2 欄」，對方可能寫「8 行、2 列」。':'簡體模式採用大陸用法：一筆記錄叫「行」（row），一個屬性叫「列」（column）。同一張表，簡體模式寫「8 行、2 列」，繁體模式與朗讀用的是「8 列、2 欄」。',
};
