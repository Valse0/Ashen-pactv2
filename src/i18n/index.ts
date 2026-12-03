const localeFiles=import.meta.glob('./locales/*.json',{eager:true,import:'default'}) as Record<string,Record<string,string>>;
const locales=Object.fromEntries(Object.entries(localeFiles).map(([path,value])=>[path.split('/').pop()!.replace('.json',''),value]));
const fallback=locales.tr??{};
let active='tr';
const names:Record<string,string>={tr:'Türkçe',en:'English',es:'Español'};
export function setLocale(locale:string){active=locales[locale]?locale:'tr';}
export function getAvailableLocales(){return Object.keys(locales).map(code=>({code,name:names[code]??code.toUpperCase()}));}
export function t(key:string):string{return locales[active]?.[key]??fallback[key]??key;}
