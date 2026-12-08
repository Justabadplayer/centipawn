import type { ReactNode } from 'react';
export type IconClassification='Brilliant'|'Great'|'Book'|'Best'|'Excellent'|'Good'|'Inaccuracy'|'Mistake'|'Miss'|'Blunder';
export const CLASSIFICATIONS:IconClassification[]=['Brilliant','Great','Book','Best','Excellent','Good','Inaccuracy','Mistake','Miss','Blunder'];
export const CLASSIFICATION_CONFIG:Record<IconClassification,{name:string;color:string;symbol:ReactNode;description:string}>={
 Brilliant:{name:'Brilliant',color:'#26C2A3',symbol:<text x="12" y="17.5" textAnchor="middle" fontSize="16" fontWeight="900" fill="white">!!</text>,description:'Brilliant move'},
 Great:{name:'Great',color:'#749BBE',symbol:<text x="12" y="18" textAnchor="middle" fontSize="19" fontWeight="900" fill="white">!</text>,description:'Great move'},
 Book:{name:'Book',color:'#D5A57D',symbol:<path fill="white" d="M3.7 6.1c2.7-.9 5-.4 7.3 1.1v11c-2.2-1.5-4.8-2-7.3-1.1zm16.6 0c-2.7-.9-5-.4-7.3 1.1v11c2.2-1.5 4.8-2 7.3-1.1z"/>,description:'Opening book move'},
 Best:{name:'Best',color:'#81B64C',symbol:<path fill="white" d="m12 3.3 2.6 5.3 5.9.9-4.25 4.15 1 5.85L12 16.75 6.75 19.5l1-5.85L3.5 9.5l5.9-.9z"/>,description:'Best move'},
 Excellent:{name:'Excellent',color:'#81B64C',symbol:<path fill="white" d="M9.2 19H6V10h3.2zm1.5-9.1 3.1-5c.65-1 1.9-.6 1.9.6v3.2H19c1.2 0 1.6.9 1.2 2l-1.7 6.5c-.25 1-1 1.8-2.2 1.8h-5.6z"/>,description:'Excellent move'},
 Good:{name:'Good',color:'#96BC75',symbol:<path d="m5 12 4.5 4.5L19 7.5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>,description:'Good move'},
 Inaccuracy:{name:'Inaccuracy',color:'#F7C631',symbol:<text x="12" y="17.3" textAnchor="middle" fontSize="14" fontWeight="900" fill="white">?!</text>,description:'Inaccuracy'},
 Mistake:{name:'Mistake',color:'#FFA459',symbol:<text x="12" y="18" textAnchor="middle" fontSize="19" fontWeight="900" fill="white">?</text>,description:'Mistake'},
 Miss:{name:'Miss',color:'#FF776D',symbol:<path d="m7 7 10 10M17 7 7 17" stroke="white" strokeWidth="3" strokeLinecap="round"/>,description:'Missed opportunity'},
 Blunder:{name:'Blunder',color:'#FA412D',symbol:<text x="12" y="17.3" textAnchor="middle" fontSize="14" fontWeight="900" fill="white">??</text>,description:'Blunder'},
};
export function MoveClassificationIcon({classification,className='',size=20}:{classification:IconClassification;className?:string;size?:number}){const c=CLASSIFICATION_CONFIG[classification];return <svg className={className} width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={c.description}><title>{c.name}</title><circle cx="12" cy="12" r="12" fill={c.color}/>{c.symbol}</svg>}
