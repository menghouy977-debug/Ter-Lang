const dayMs = 86_400_000;
const khmerClock = new Intl.DateTimeFormat("en-US", {
  timeZone:"Asia/Phnom_Penh", year:"numeric",month:"2-digit",day:"2-digit",
  hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23",
});
type Duration = {totalDays:number;years:number;months:number;days:number;hours:number;minutes:number;seconds:number};
// Calendar calculations use UTC representations of Cambodian civil dates, not the visitor's timezone.
export function relationshipDuration(startDate:string, now = new Date()):Duration {
  const zero={totalDays:0,years:0,months:0,days:0,hours:0,minutes:0,seconds:0};
  const start = new Date(startDate+"T00:00:00Z");
  if (!Number.isFinite(start.valueOf()) || start.toISOString().slice(0,10)!==startDate || !Number.isFinite(now.valueOf())) return zero;
  const part=Object.fromEntries(khmerClock.formatToParts(now).map(p=>[p.type,Number(p.value)]));
  const today=Date.UTC(part.year,part.month-1,part.day);
  if(today<start.valueOf())return zero;
  const startYear=start.getUTCFullYear(),startMonth=start.getUTCMonth(),startDay=start.getUTCDate();
  let months=(part.year-startYear)*12+part.month-1-startMonth;
  const anchor=(n:number)=>{
    const first=new Date(Date.UTC(startYear,startMonth+n,1));
    const lastDay=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
    return Date.UTC(first.getUTCFullYear(),first.getUTCMonth(),Math.min(startDay,lastDay));
  };
  if(anchor(months)>today)months--;
  return {totalDays:Math.round((today-start.valueOf())/dayMs),years:Math.floor(months/12),months:months%12,days:Math.round((today-anchor(months))/dayMs),hours:part.hour,minutes:part.minute,seconds:part.second};
}
