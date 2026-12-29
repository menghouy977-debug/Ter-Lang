"use client";
import { useLanguage } from "../../components/LanguageContext";
export default function AdminLoading() {
  const en=useLanguage().language==="en";
  return <main className="admin-route-loading" role="status" aria-busy="true" data-admin-loading>
    <div className="admin-loading-spinner" aria-hidden="true"/>
    <div><h1>{en?"Opening admin section…":"កំពុងបើកផ្នែកគ្រប់គ្រង…"}</h1><p>{en?"You can still use the menu while this section loads.":"អ្នកនៅតែអាចប្រើម៉ឺនុយខណៈពេលផ្នែកនេះកំពុងដំណើរការ។"}</p></div>
  </main>;
}
