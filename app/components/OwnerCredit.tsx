"use client";
import { usePathname } from "next/navigation";
import { useLanguage } from "./LanguageContext";
import { useStory } from "./StoryProvider";
export default function OwnerCredit(){
  const path=usePathname(); const {visitorCopy}=useStory(); const {language}=useLanguage();
  if(path.startsWith("/admin") || path==="/preview-admin") return null;
  return <footer data-owner-credit className="owner-credit flex-wrap"><span aria-hidden="true">©</span><span>{visitorCopy.ownerCredit}</span><small className="basis-full text-center text-[10px] text-slate-400">{language==="en"?"Anonymous visit counts only; respects browser privacy preferences.":"រាប់ការចូលទស្សនាដោយអនាមិក និងគោរពការកំណត់ឯកជនភាព។"}</small></footer>;
}
