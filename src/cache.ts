import type { Evaluation } from './chess';

// Storage is optional, including in browsers where even accessing indexedDB throws.
let database:Promise<IDBDatabase | null> | undefined;
function openDatabase():Promise<IDBDatabase | null> {
  if(database)return database;
  database=new Promise(resolve=>{
    try {
      if(typeof indexedDB==='undefined'){resolve(null);return;}
      const r=indexedDB.open('centipawn',1);
      r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('evaluations'))r.result.createObjectStore('evaluations');};
      r.onsuccess=()=>resolve(r.result);
      r.onerror=()=>resolve(null);
      r.onblocked=()=>resolve(null);
    } catch {resolve(null);}
  });
  return database;
}
export async function getEvaluation(key:string):Promise<Evaluation|undefined>{
  try {const d=await openDatabase();if(!d)return;return await new Promise((resolve,reject)=>{const r=d.transaction('evaluations').objectStore('evaluations').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}catch{return undefined;}
}
export async function saveEvaluation(key:string,value:Evaluation):Promise<void>{
  try {const d=await openDatabase();if(!d)return;await new Promise<void>((resolve,reject)=>{const tx=d.transaction('evaluations','readwrite');tx.objectStore('evaluations').put(value,key);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}catch{/* Analysis remains available without storage. */}
}
export async function clearCache():Promise<void>{
  try {const d=await openDatabase();if(!d)return;await new Promise<void>((resolve,reject)=>{const tx=d.transaction('evaluations','readwrite');tx.objectStore('evaluations').clear();tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}catch{/* Storage is optional. */}
}
