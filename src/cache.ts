import type { Evaluation } from './chess';
const db = new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('centipawn',1);r.onupgradeneeded=()=>r.result.createObjectStore('evaluations');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
export async function getEvaluation(key:string):Promise<Evaluation|undefined>{try {const d=await db; return await new Promise((resolve,reject)=>{const r=d.transaction('evaluations').objectStore('evaluations').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}catch{return undefined;}}
export async function saveEvaluation(key:string,value:Evaluation){try{const d=await db; const tx=d.transaction('evaluations','readwrite');tx.objectStore('evaluations').put(value,key);}catch{/* Storage is optional. */}}
export async function clearCache(){try{const d=await db;d.transaction('evaluations','readwrite').objectStore('evaluations').clear();}catch{/* Storage is optional. */}}
