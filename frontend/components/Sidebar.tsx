"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Camera, ChartNoAxesCombined, CircleHelp, LayoutDashboard, MessageCircle, Settings, Leaf } from "lucide-react";
const links = [
  {href:"/",label:"Overview",icon:LayoutDashboard},
  {href:"/scan",label:"Scan a meal",icon:Camera},
  {href:"/analytics",label:"Nutrition",icon:ChartNoAxesCombined},
  {href:"/assistant",label:"AI assistant",icon:MessageCircle},
  {href:"/profile",label:"My profile",icon:Settings}
];
export function Sidebar() {
 const path=usePathname();
 return <aside className="border-b border-[#e7eee8] bg-white px-5 py-4 md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r md:px-5 md:py-7">
  <Link href="/" className="mb-5 flex items-center gap-2 text-xl font-bold tracking-tight md:mb-10"><span className="rounded-xl bg-brand-100 p-2 text-brand-700"><Leaf size={21}/></span>NutriTrack<span className="text-brand-600">AI</span></Link>
  <nav className="flex gap-1 overflow-x-auto md:flex-col">{links.map(({href,label,icon:Icon})=><Link key={href} href={href} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${path===href?"bg-brand-50 text-brand-700":"text-[#66736b] hover:bg-gray-50"}`}><Icon size={18}/>{label}</Link>)}</nav>
  <div className="mt-10 hidden rounded-2xl bg-[#f2f8f3] p-4 md:block"><Activity className="mb-3 text-brand-600"/><p className="text-sm font-semibold">Small steps add up</p><p className="mt-1 text-xs leading-5 text-[#718078]">Build healthy habits one meal at a time.</p></div>
  <p className="mt-8 hidden text-xs text-[#9aa69e] md:block">NutriTrack AI · Wellness estimates</p>
 </aside>
}
