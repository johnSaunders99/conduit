// Endonyms: these labels are intentionally displayed in their own writing system.
export const scripts={hant:{short:'繁',name:'繁體中文'},hans:{short:'简',name:'简体中文'}} as const;
export type Script=keyof typeof scripts;
