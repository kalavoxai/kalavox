export function malaysiaToday(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
export function fxAgeDays(d,today=malaysiaToday()){return Math.round((Date.parse(today+'T00:00:00Z')-Date.parse(d+'T00:00:00Z'))/86400000)}
const HOLIDAYS=new Set(['2026-01-01','2026-02-01','2026-02-02','2026-02-17','2026-02-18','2026-03-07','2026-03-20','2026-03-21','2026-03-22','2026-03-23','2026-05-01','2026-05-27','2026-05-31','2026-06-01','2026-06-02','2026-06-17','2026-08-25','2026-08-31','2026-09-16','2026-11-08','2026-11-09','2026-12-25','2027-01-01','2027-02-06','2027-02-08','2027-02-24','2027-03-09','2027-03-10','2027-05-01','2027-05-16','2027-06-06','2027-06-07','2027-08-14','2027-08-31','2027-09-16','2027-10-28','2027-12-25']);
function mytDate(iso){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(iso))}
export function workingDaysSince(iso){if(!iso)return null;let cur=Date.parse(mytDate(iso)+'T00:00:00Z');const end=Date.parse(malaysiaToday()+'T00:00:00Z');let n=0;while(cur<end){cur+=86400000;const d=new Date(cur).getUTCDay();if(d!==0&&d!==6)n++}return n}
function gapExplained(rateDate){let cur=Date.parse(rateDate+'T00:00:00Z');const end=Date.parse(malaysiaToday()+'T00:00:00Z');while(cur<end-86400000){cur+=86400000;const dt=new Date(cur);const d=dt.getUTCDay();const s=dt.toISOString().slice(0,10);if(d!==0&&d!==6&&!HOLIDAYS.has(s))return false}return true}
export function fxGate(rateDate,fetchedAt){
 if(!rateDate)return{ok:false,status:'FX_MISSING',age_days:null,rate_date:null,sync_working_days:null,admin_alert:true,fallback:'MYR'};
 const age_days=fxAgeDays(rateDate),sync_working_days=workingDaysSince(fetchedAt);
 const base={age_days,rate_date:rateDate,sync_working_days};
 if(sync_working_days===null||sync_working_days>2)return{ok:false,status:'FX_STALE',...base,admin_alert:true,fallback:'MYR',reason:'BNM sync failed over 2 working days'};
 if(age_days<=2)return{ok:true,status:'FX_FRESH',...base,admin_alert:false};
 if(age_days<=4)return{ok:true,status:'FX_WARNING',...base,admin_alert:true,reason:'BNM rate over 2 days old, verify holiday'};
 if(gapExplained(rateDate))return{ok:true,status:'FX_WARNING',...base,admin_alert:true,reason:'Long holiday gap explained by calendar, verify'};
 return{ok:false,status:'FX_STALE',...base,admin_alert:true,fallback:'MYR',reason:'BNM rate over 4 days, calendar does not explain gap'};
}
