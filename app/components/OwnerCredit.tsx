"use client";
import { usePathname } from "next/navigation";
import { useStory } from "./StoryProvider";
export default function OwnerCredit(){
  const path=usePathname(); const {visitorCopy}=useStory();
  if(path.startsWith("/admin") || path==="/preview-admin") return null;
  return <footer data-owner-credit className="owner-credit"><span aria-hidden="true">©</span><span>{visitorCopy.ownerCredit}</span></footer>;
}
