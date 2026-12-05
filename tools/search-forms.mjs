// Search also works before the display dictionary has ever been requested. At
// build time derive a plain lookup table, not another client-side OpenCC engine.
import characters from 'opencc-js/dict/TSCharacters';
import phrases from 'opencc-js/dict/TWPhrasesRev';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
const id='virtual:conduit-search-forms',resolved='\0'+id;
export function searchForms(){return {name:'conduit-search-forms',
  resolveId(s){if(s===id)return resolved},
  load(s){if(s!==resolved)return;return 'export default '+JSON.stringify(phrases+'|'+characters)},
  generateBundle(){const dir=path.resolve(path.dirname(createRequire(import.meta.url).resolve('opencc-js/core')),'../..');
    for(const name of ['LICENSE','LICENSES/Apache-2.0.txt','THIRD_PARTY_LICENSES.md'])this.emitFile({type:'asset',fileName:'licenses/opencc-js/'+name,source:fs.readFileSync(path.join(dir,name))});
  }
}}
