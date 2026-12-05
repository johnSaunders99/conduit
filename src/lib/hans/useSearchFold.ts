import {useEffect,useState} from 'react';
import {loadAppChunk} from '../chunkRecovery';
export const lower=(s:string)=>s.toLowerCase();
export function useSearchFold(text:string){
  const [fold,setFold]=useState(()=>lower),needed=/\p{Script=Han}/u.test(text);
  useEffect(()=>{let live=true;if(needed)void loadAppChunk(()=>import('./search'),false).then(m=>{if(live)setFold(()=>m.foldSearch)}).catch(()=>{});
    return ()=>{live=false};},[needed]);return fold;
}
