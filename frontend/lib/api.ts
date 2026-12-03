export const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
export async function api<T>(path:string, init?:RequestInit):Promise<T> {
 const res=await fetch(`${API}${path}`,init);
 if(!res.ok) { const body=await res.json().catch(()=>({})); throw new Error(body.detail || "Something went wrong"); }
 return res.json();
}
export const DEMO_USER = "demo-user";
