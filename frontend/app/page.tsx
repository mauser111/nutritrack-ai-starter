"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Camera, Flame, Plus, Sparkles, Utensils } from "lucide-react";
import { api, DEMO_USER } from "@/lib/api";
type Meal={id:number;food_name:string;meal_type:string;serving:string;calories:number;protein:number;carbs:number;fat:number};
const TARGET=2000;
export default function Dashboard(){
 const [meals,setMeals]=useState<Meal[]>([]); const [loading,setLoading]=useState(true);
 useEffect(()=>{api<Meal[]>(`/meals/today?user_id=${DEMO_USER}`).then(setMeals).catch(()=>setMeals([])).finally(()=>setLoading(false));},[]);
 const total=meals.reduce((s,m)=>s+m.calories,0), protein=meals.reduce((s,m)=>s+m.protein,0), carbs=meals.reduce((s,m)=>s+m.carbs,0), fat=meals.reduce((s,m)=>s+m.fat,0);
 const pct=Math.min(100,total/TARGET*100), circumference=2*Math.PI*54;
 return <div className="space-y-7">
  <header className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm muted">Your nutrition overview</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Good day 👋</h1><p className="mt-2 text-sm muted">A little progress is still progress.</p></div><Link className="btn" href="/scan"><Camera size={17}/> Scan food</Link></header>
  <section className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
   <div className="card p-6"><div className="flex items-center justify-between"><div><p className="text-sm muted">Calories consumed</p><p className="mt-2 text-3xl font-bold">{Math.round(total).toLocaleString()} <span className="text-sm font-normal muted">kcal</span></p></div><span className="rounded-xl bg-brand-50 p-3 text-brand-700"><Flame/></span></div>
    <div className="mt-6 flex items-center gap-7"><svg width="144" height="144" viewBox="0 0 120 120" className="-rotate-90"><circle cx="60" cy="60" r="54" fill="none" stroke="#edf2ee" strokeWidth="10"/><circle cx="60" cy="60" r="54" fill="none" stroke="#2eaa68" strokeWidth="10" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference*(1-pct/100)}/></svg><div><p className="text-2xl font-bold">{Math.max(0,TARGET-Math.round(total)).toLocaleString()}</p><p className="text-sm muted">kcal remaining</p><p className="mt-3 text-xs muted">Daily demo target: {TARGET.toLocaleString()} kcal</p><Link href="/profile" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">Personalize goal <ArrowUpRight size={14}/></Link></div></div>
   </div>
   <div className="card p-6"><p className="font-semibold">Your macros</p><p className="mt-1 text-sm muted">Today's nutrition breakdown</p><Macro label="Protein" value={protein} color="bg-blue-500" goal={120}/><Macro label="Carbs" value={carbs} color="bg-amber-500" goal={220}/><Macro label="Fat" value={fat} color="bg-rose-400" goal={65}/></div>
  </section>
  <section className="grid gap-4 md:grid-cols-2"><Link href="/scan" className="card flex items-center justify-between p-5 hover:border-brand-200"><div><span className="mb-3 inline-flex rounded-xl bg-brand-50 p-2 text-brand-700"><Camera/></span><h3 className="font-semibold">Scan your meal</h3><p className="mt-1 text-sm muted">Use AI to estimate food and nutrition.</p></div><ArrowUpRight className="text-brand-600"/></Link><Link href="/assistant" className="card flex items-center justify-between p-5 hover:border-brand-200"><div><span className="mb-3 inline-flex rounded-xl bg-purple-50 p-2 text-purple-600"><Sparkles/></span><h3 className="font-semibold">Ask Nutri AI</h3><p className="mt-1 text-sm muted">Get ideas and answers about nutrition.</p></div><ArrowUpRight className="text-purple-600"/></Link></section>
  <section className="card p-6"><div className="mb-5 flex items-center justify-between"><div><h2 className="text-lg font-bold">Today's meals</h2><p className="text-sm muted">Your food journal</p></div><Link href="/scan" className="btn btn-secondary"><Plus size={16}/> Add meal</Link></div>
   {loading?<p className="py-8 text-center text-sm muted">Loading meals…</p>:meals.length===0?<div className="rounded-xl bg-[#f8faf8] py-10 text-center"><Utensils className="mx-auto mb-3 text-[#9aaa9f]"/><p className="font-medium">No meals logged yet</p><p className="mt-1 text-sm muted">Scan a meal or add food to start tracking.</p><Link href="/scan" className="mt-4 inline-flex btn">Scan your first meal</Link></div>:<div className="divide-y divide-[#edf1ed]">{meals.map(m=><div key={m.id} className="flex items-center justify-between py-3"><div><p className="font-medium">{m.food_name}</p><p className="text-xs muted">{m.meal_type} · {m.serving}</p></div><p className="font-semibold">{Math.round(m.calories)} kcal</p></div>)}</div>}
  </section>
  <p className="text-xs muted">Calorie targets and food scans are estimates. Adjust entries to match actual portions.</p>
 </div>
}
function Macro({label,value,color,goal}:{label:string;value:number;color:string;goal:number}){return <div className="mt-5"><div className="mb-2 flex justify-between text-sm"><span>{label}</span><span className="font-semibold">{Math.round(value)}g <span className="muted font-normal">/ {goal}g</span></span></div><div className="h-2 overflow-hidden rounded-full bg-gray-100"><div className={`h-full rounded-full ${color}`} style={{width:`${Math.min(100,value/goal*100)}%`}}/></div></div>}
