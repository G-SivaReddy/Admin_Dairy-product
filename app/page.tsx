"use client";
import { useEffect, useState } from "react";
import { LayoutDashboard, ClipboardList, Truck, Package, Building2, ScrollText, RefreshCw, LogIn } from "lucide-react";

const API = process.env.NEXT_PUBLIC_CORE_API_URL || "http://localhost:8001/api";
type KPI = {orders_total:number; orders_pending:number; delivered_total:number; revenue:string};

export default function AdminPage() {
  const [username,setUsername] = useState("admin");
  const [password,setPassword] = useState("");
  const [token,setToken] = useState("");
  const [message,setMessage] = useState("Sign in to load live operations data.");
  const [kpi,setKpi] = useState<KPI>({orders_total:0,orders_pending:0,delivered_total:0,revenue:"0"});
  const [orders,setOrders] = useState<any[]>([]);
  const [loading,setLoading] = useState(false);

  async function signIn() {
    setLoading(true); setMessage("");
    try {
      const r = await fetch(`${API}/auth/token/`, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username,password})});
      const data = await r.json();
      if (!r.ok) throw new Error(data.detail || "Login failed");
      setToken(data.access); setMessage("Signed in. Loading dashboard…");
      await loadDashboard(data.access);
    } catch(e:any) { setMessage(e.message); }
    finally { setLoading(false); }
  }
  async function loadDashboard(access=token) {
    if (!access) return;
    setLoading(true);
    try {
      const headers = {Authorization:`Bearer ${access}`};
      const [kr,or] = await Promise.all([fetch(`${API}/admin/dashboard/`,{headers}),fetch(`${API}/orders/`,{headers})]);
      if (!kr.ok || !or.ok) throw new Error("Could not load data. Check API permissions.");
      setKpi(await kr.json()); setOrders(await or.json()); setMessage("Dashboard refreshed successfully.");
    } catch(e:any) { setMessage(e.message); }
    finally { setLoading(false); }
  }

  return <main className="min-h-screen">
    <header className="bg-amber-700 text-white px-8 py-6 shadow-sm">
      <div className="max-w-7xl mx-auto"><h1 className="text-3xl font-bold">PureDairy — Admin & Operations Console</h1><p className="mt-1 text-amber-100">Operations Admin</p></div>
    </header>
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <section className="panel flex flex-wrap items-center gap-3">
        <input className="field w-64" value={username} onChange={e=>setUsername(e.target.value)} placeholder="Username"/>
        <input className="field w-52" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password"/>
        <button className="btn bg-amber-600 hover:bg-amber-700" onClick={signIn} disabled={loading}><LogIn className="inline mr-2" size={17}/>Admin Sign In</button>
        <button className="btn bg-slate-800 hover:bg-slate-900" onClick={()=>loadDashboard()} disabled={!token || loading}><RefreshCw className="inline mr-2" size={16}/>Refresh Dashboard</button>
        <span className="text-sm muted">{message}</span>
      </section>
      <section className="grid md:grid-cols-4 gap-5">
        {[["Total Orders",kpi.orders_total,ClipboardList],["Pending Orders",kpi.orders_pending,Package],["Delivered",kpi.delivered_total,Truck],["Delivered Revenue",`₹ ${kpi.revenue}`,LayoutDashboard]].map(([label,value,Icon]:any)=>
          <div className="panel" key={label}><div className="flex justify-between items-center text-slate-500"><span>{label}</span><Icon size={21}/></div><div className="text-3xl font-bold mt-4">{value}</div></div>)}
      </section>
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="panel">
          <h2 className="text-xl font-semibold mb-5">Orders & Route Assignment</h2>
          <div className="flex flex-wrap gap-3"><input className="field flex-1 min-w-32" placeholder="Route code e.g. RT-BLR-01"/><input className="field flex-1 min-w-32" placeholder="Order IDs e.g. 1,2"/><button className="btn bg-amber-600" disabled title="Route assignment API is available; connect selected rider and order IDs.">Assign Rider</button></div>
          <p className="muted text-sm mt-3">Route assignment controls are a UI foundation; wire rider selection and validation before operational use.</p>
        </div>
        <div className="panel"><h2 className="text-xl font-semibold mb-5">FEFO Inventory Batches & Cold Chain</h2><p className="muted">Inventory API foundation is available at <code>/api/inventory/batches/</code>. Add batch records to display expiry and temperature alerts.</p></div>
        <div className="panel"><h2 className="text-xl font-semibold mb-5">B2B Businesses & KYC</h2><p className="muted">Reserved for business onboarding, document review and KYC approvals.</p></div>
        <div className="panel"><h2 className="text-xl font-semibold mb-5">Recent Audit Logs</h2><p className="muted">Audit API foundation is available at <code>/api/audit-logs/</code>.</p></div>
      </section>
      <section className="panel">
        <div className="flex items-center justify-between mb-4"><h2 className="text-xl font-semibold">Recent Orders</h2><span className="text-sm muted">{orders.length} records</span></div>
        <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="bg-slate-50"><tr><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Status</th><th className="p-3">Amount</th></tr></thead><tbody>
          {orders.slice(0,10).map(o=><tr className="border-t" key={o.id}><td className="p-3">{o.order_number}</td><td className="p-3">{o.customer_name}</td><td className="p-3">{o.status}</td><td className="p-3">₹ {o.total_amount}</td></tr>)}
          {!orders.length && <tr><td className="p-4 muted" colSpan={4}>Sign in and load orders. No order records are available yet.</td></tr>}
        </tbody></table></div>
      </section>
    </div>
  </main>;
}
