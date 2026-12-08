type IconName='first'|'previous'|'play'|'pause'|'next'|'last'|'back'|'settings';
export function ControlIcon({name}:{name:IconName}){
 const paths:Record<IconName,React.ReactNode>={
 first:<><path d="M6 5v14"/><path d="m17 5-7 7 7 7"/></>,previous:<path d="m15 5-7 7 7 7"/>,
 play:<path d="M8 4.5v15l11-7.5z" fill="currentColor" stroke="none"/>,pause:<><path d="M9 5v14"/><path d="M15 5v14"/></>,next:<path d="m9 5 7 7-7 7"/>,last:<><path d="M18 5v14"/><path d="m7 5 7 7-7 7"/></>,
 back:<><path d="M19 12H5"/><path d="m10 7-5 5 5 5"/></>,settings:<><circle cx="12" cy="12" r="3"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4m10.6 10.6 1.4 1.4m0-13.4-1.4 1.4M6.7 17.3l-1.4 1.4"/><circle cx="12" cy="12" r="7"/></>};
 return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
