import { useState, useEffect, useCallback, useRef } from "react";

// ─── STORAGE — shared with customer site ───
const store = {
  async get(k) { try { const r = await window.storage.get(k,true); return r?JSON.parse(r.value):null; } catch{return null;} },
  async set(k,v) { try { await window.storage.set(k,JSON.stringify(v),true); return true; } catch{return false;} }
};

// ─── CONSTANTS ───
const TABLES = [
  {id:"T1",name:"Table 1",seats:2,zone:"The Cave"},  {id:"T2",name:"Table 2",seats:2,zone:"The Cave"},
  {id:"T3",name:"Table 3",seats:4,zone:"The Cave"},  {id:"T4",name:"Table 4",seats:4,zone:"The Cave"},
  {id:"T5",name:"Table 5",seats:6,zone:"Dhara"},     {id:"T6",name:"Table 6",seats:6,zone:"Dhara"},
  {id:"T7",name:"Table 7",seats:8,zone:"Dhara"},     {id:"T8",name:"Table 8",seats:2,zone:"Van"},
  {id:"T9",name:"Table 9",seats:4,zone:"Van"},       {id:"T10",name:"Table 10",seats:4,zone:"Open Sky"},
];
const TIMES = ["12:00","12:30","13:00","13:30","14:00","14:30","19:00","19:30","20:00","20:30","21:00","21:30"];
const SC = {
  confirmed:{bg:"#D1FAE5",text:"#065F46",label:"Confirmed"},
  seated:   {bg:"#DBEAFE",text:"#1E40AF",label:"Seated"},
  completed:{bg:"#F3F4F6",text:"#374151",label:"Completed"},
  cancelled:{bg:"#FEE2E2",text:"#991B1B",label:"Cancelled"},
  noshow:   {bg:"#FEE2E2",text:"#991B1B",label:"No Show"},
};
const C = {
  primary:"#1B4332", pl:"#2D6A4F", accent:"#C9A84C",
  text:"#1A1A1A", muted:"#6B7280", light:"#9CA3AF",
  border:"#E5E2DD", cream:"#F5F3EE", white:"#FFFFFF", dark:"#0A0A0A",
};
const FONT = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap";
const INP = {padding:"14px 16px",border:"1.5px solid #E5E2DD",borderRadius:10,fontSize:15,outline:"none",fontFamily:"'Inter',sans-serif",background:"#fff",width:"100%",boxSizing:"border-box"};

function fmtDate(d){return new Date(d).toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"});}
function today(){return new Date().toISOString().split("T")[0];}

// ─── ICONS ───
const Ico = {
  Check:()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  X:()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Home:()=><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  List:()=><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
  Grid:()=><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
  Users:()=><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Chart:()=><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  Bell:()=><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  Lock:()=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
};

function Badge({status}){
  const s=SC[status]||{bg:"#F3F4F6",text:"#374151",label:status};
  return <span style={{padding:"3px 12px",borderRadius:20,fontSize:12,fontWeight:600,background:s.bg,color:s.text,whiteSpace:"nowrap"}}>{s.label}</span>;
}
function StatCard({label,value,color,sub}){
  return(
    <div style={{background:C.white,borderRadius:14,padding:"20px 24px",border:`1px solid ${C.border}`}}>
      <p style={{margin:"0 0 4px",fontSize:13,color:C.muted}}>{label}</p>
      <p style={{margin:0,fontSize:34,fontWeight:700,color:color||C.primary}}>{value}</p>
      {sub&&<p style={{margin:"4px 0 0",fontSize:12,color:C.light}}>{sub}</p>}
    </div>
  );
}

function ManagerApp({onCustomer}){
  const[tab,setTab]=useState("dashboard");
  const[allRes,setAllRes]=useState([]);
  const[guests,setGuests]=useState([]);
  const[selDate,setSelDate]=useState(today());
  const[loading,setLoading]=useState(true);

  const load=useCallback(async()=>{
    const[r,g]=await Promise.all([store.get("vandhara-reservations"),store.get("vandhara-guests")]);
    setAllRes(r||[]);setGuests(g||[]);setLoading(false);
  },[]);

  useEffect(()=>{load();const i=setInterval(load,4000);return()=>clearInterval(i);},[load]);

  async function updRes(id,updates){
    const d=await store.get("vandhara-reservations")||[];
    const i=d.findIndex(r=>r.id===id);
    if(i>=0){Object.assign(d[i],updates);await store.set("vandhara-reservations",d);setAllRes([...d]);}
  }

  const dayRes=allRes.filter(r=>r.date===selDate&&r.status!=="cancelled");
  const confirmed=dayRes.filter(r=>r.status==="confirmed");
  const seated=dayRes.filter(r=>r.status==="seated");
  const completed=dayRes.filter(r=>r.status==="completed");
  const covers=dayRes.reduce((s,r)=>s+r.guests,0);

  const TABS=[
    {id:"dashboard",label:"Dashboard",icon:<Ico.Home/>},
    {id:"reservations",label:"Reservations",icon:<Ico.List/>},
    {id:"tables",label:"Floor Plan",icon:<Ico.Grid/>},
    {id:"guests",label:"Guests",icon:<Ico.Users/>},
    {id:"analytics",label:"Analytics",icon:<Ico.Chart/>},
  ];

  return(
    <div style={{minHeight:"100vh",background:C.cream,fontFamily:"'Inter',sans-serif",display:"flex"}}>
      <link href={FONT} rel="stylesheet"/>
      {/* SIDEBAR */}
      <div style={{width:220,background:C.primary,color:"#fff",display:"flex",flexDirection:"column",minHeight:"100vh",flexShrink:0,position:"sticky",top:0}}>
        <div style={{padding:"20px 20px 18px",borderBottom:"1px solid rgba(255,255,255,.12)"}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}>
            <div style={{width:32,height:32,borderRadius:8,background:C.accent,display:"flex",alignItems:"center",justifyContent:"center",color:C.primary,fontWeight:700,fontSize:14,fontFamily:"'Cormorant Garamond',serif"}}>V</div>
            <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:20,fontWeight:600}}>Vandhara</span>
          </div>
          <p style={{margin:0,fontSize:11,opacity:.5,letterSpacing:.5}}>Manager Dashboard</p>
        </div>
        <nav style={{padding:"14px 12px",flex:1}}>
          {TABS.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} style={{display:"flex",alignItems:"center",gap:10,width:"100%",padding:"11px 12px",background:tab===t.id?"rgba(255,255,255,.16)":"transparent",border:"none",color:"#fff",borderRadius:8,fontSize:14,cursor:"pointer",fontFamily:"inherit",marginBottom:3,textAlign:"left",fontWeight:tab===t.id?600:400,opacity:tab===t.id?1:.65,transition:"all .15s"}}>
              {t.icon}{t.label}
            </button>
          ))}
        </nav>
        <div style={{padding:"14px 12px",borderTop:"1px solid rgba(255,255,255,.1)"}}>
          <p style={{margin:0,fontSize:11,color:"rgba(255,255,255,.3)",textAlign:"center",letterSpacing:.5}}>Vandhara Staff Portal</p>
        </div>
      </div>

      {/* MAIN */}
      <div style={{flex:1,overflow:"auto",maxHeight:"100vh",display:"flex",flexDirection:"column"}}>
        {/* TOPBAR */}
        <div style={{padding:"15px 28px",background:C.white,borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0,position:"sticky",top:0,zIndex:10}}>
          <h2 style={{margin:0,fontFamily:"'Cormorant Garamond',serif",fontSize:22,fontWeight:600}}>{TABS.find(t=>t.id===tab)?.label}</h2>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <input type="date" value={selDate} onChange={e=>setSelDate(e.target.value)} style={{padding:"8px 14px",border:`1px solid ${C.border}`,borderRadius:8,fontSize:14,fontFamily:"inherit",outline:"none"}}/>
            <div style={{width:36,height:36,borderRadius:"50%",background:C.primary,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:14}}>M</div>
          </div>
        </div>

        <div style={{padding:28,flex:1,overflow:"auto"}}>
          {loading?(
            <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:200,color:C.muted}}>Loading...</div>
          ):(
            <>
              {tab==="dashboard"&&<MGR_Dashboard dayRes={dayRes} confirmed={confirmed} seated={seated} completed={completed} covers={covers} updRes={updRes}/>}
              {tab==="reservations"&&<MGR_Reservations dayRes={dayRes} updRes={updRes}/>}
              {tab==="tables"&&<MGR_Tables dayRes={dayRes} updRes={updRes}/>}
              {tab==="guests"&&<MGR_Guests guests={guests} allRes={allRes}/>}
              {tab==="analytics"&&<MGR_Analytics allRes={allRes} guests={guests}/>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── MANAGER VIEWS ───

function StatCard({label,value,color}){
  return(
    <div style={{background:C.white,borderRadius:14,padding:"20px 24px",border:`1px solid ${C.border}`}}>
      <p style={{margin:"0 0 4px",fontSize:13,color:C.muted}}>{label}</p>
      <p style={{margin:0,fontSize:34,fontWeight:700,color:color||C.primary}}>{value}</p>
    </div>
  );
}

function Badge({status}){
  const s=SC[status]||{bg:"#F3F4F6",text:"#374151",label:status};
  return <span style={{padding:"3px 12px",borderRadius:20,fontSize:12,fontWeight:600,background:s.bg,color:s.text,whiteSpace:"nowrap"}}>{s.label}</span>;
}

function MGR_Dashboard({dayRes,confirmed,seated,completed,covers,updRes}){
  return(
    <div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:28}}>
        <StatCard label="Total Today" value={dayRes.length}/>
        <StatCard label="Confirmed" value={confirmed.length} color="#059669"/>
        <StatCard label="Seated Now" value={seated.length} color="#2563EB"/>
        <StatCard label="Covers" value={covers} color={C.accent}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
        {/* UPCOMING */}
        <div style={{background:C.white,borderRadius:14,border:`1px solid ${C.border}`,overflow:"hidden"}}>
          <div style={{padding:"14px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <h3 style={{margin:0,fontSize:15,fontWeight:600}}>Upcoming</h3>
            <span style={{fontSize:13,color:C.muted,fontWeight:500}}>{confirmed.length} reservations</span>
          </div>
          <div style={{maxHeight:360,overflow:"auto"}}>
            {confirmed.length===0?<p style={{padding:24,color:C.muted,textAlign:"center",fontSize:14}}>No upcoming reservations</p>:
              confirmed.map(r=>(
                <div key={r.id} style={{padding:"14px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}>
                  <div style={{flex:1,minWidth:0}}>
                    <p style={{margin:"0 0 2px",fontWeight:600,fontSize:14,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{r.name}</p>
                    <p style={{margin:0,fontSize:12,color:C.muted}}>{r.time} · {r.guests} guests · {r.zone}{r.occasion?` · ${r.occasion}`:""}</p>
                  </div>
                  <div style={{display:"flex",gap:6,flexShrink:0}}>
                    <button onClick={()=>updRes(r.id,{status:"seated"})} title="Seat guest" style={{width:32,height:32,borderRadius:8,border:"none",background:"#D1FAE5",color:"#059669",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Ico.Check/></button>
                    <button onClick={()=>updRes(r.id,{status:"noshow"})} title="No show" style={{width:32,height:32,borderRadius:8,border:"none",background:"#FEE2E2",color:"#DC2626",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Ico.X/></button>
                  </div>
                </div>
              ))
            }
          </div>
        </div>
        {/* SEATED */}
        <div style={{background:C.white,borderRadius:14,border:`1px solid ${C.border}`,overflow:"hidden"}}>
          <div style={{padding:"14px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <h3 style={{margin:0,fontSize:15,fontWeight:600}}>Currently Seated</h3>
            <span style={{fontSize:13,color:C.muted,fontWeight:500}}>{seated.length} tables</span>
          </div>
          <div style={{maxHeight:360,overflow:"auto"}}>
            {seated.length===0?<p style={{padding:24,color:C.muted,textAlign:"center",fontSize:14}}>No guests seated</p>:
              seated.map(r=>(
                <div key={r.id} style={{padding:"14px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div>
                    <p style={{margin:"0 0 2px",fontWeight:600,fontSize:14}}>{r.name}</p>
                    <p style={{margin:0,fontSize:12,color:C.muted}}>{r.time} · {r.guests} guests · {r.tableId||"Unassigned"}</p>
                  </div>
                  <button onClick={()=>updRes(r.id,{status:"completed"})} style={{padding:"6px 14px",borderRadius:8,border:"none",background:C.cream,color:C.text,cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"inherit"}}>Complete</button>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  );
}

function MGR_Reservations({dayRes,updRes}){
  const[filter,setFilter]=useState("all");
  const shown=filter==="all"?dayRes:dayRes.filter(r=>r.status===filter);
  return(
    <div>
      <div style={{display:"flex",gap:8,marginBottom:20,flexWrap:"wrap"}}>
        {["all","confirmed","seated","completed","noshow"].map(f=>{
          const cnt=f==="all"?dayRes.length:dayRes.filter(r=>r.status===f).length;
          return <button key={f} onClick={()=>setFilter(f)} style={{padding:"8px 18px",borderRadius:8,border:`1px solid ${filter===f?C.primary:C.border}`,background:filter===f?C.primary:C.white,color:filter===f?"#fff":C.text,fontSize:13,cursor:"pointer",fontFamily:"inherit",fontWeight:500,textTransform:"capitalize"}}>{f==="all"?"All":f} ({cnt})</button>;
        })}
      </div>
      <div style={{background:C.white,borderRadius:14,border:`1px solid ${C.border}`,overflow:"hidden"}}>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:14}}>
            <thead>
              <tr style={{background:C.cream}}>
                {["Guest","Phone","Time","Guests","Zone","Occasion","Status","Actions"].map(h=>(
                  <th key={h} style={{padding:"12px 16px",textAlign:"left",fontWeight:600,fontSize:12,color:C.muted,borderBottom:`1px solid ${C.border}`,whiteSpace:"nowrap"}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.length===0?<tr><td colSpan={8} style={{padding:40,textAlign:"center",color:C.muted}}>No reservations</td></tr>:
                shown.map(r=>(
                  <tr key={r.id} style={{borderBottom:`1px solid ${C.border}`}}>
                    <td style={{padding:"12px 16px",fontWeight:600}}>{r.name}</td>
                    <td style={{padding:"12px 16px",color:C.muted,fontSize:13}}>{r.phone}</td>
                    <td style={{padding:"12px 16px"}}>{r.time}</td>
                    <td style={{padding:"12px 16px"}}>{r.guests}</td>
                    <td style={{padding:"12px 16px",fontSize:13}}>{r.zone}</td>
                    <td style={{padding:"12px 16px",fontSize:13,color:C.muted}}>{r.occasion||"—"}</td>
                    <td style={{padding:"12px 16px"}}><Badge status={r.status}/></td>
                    <td style={{padding:"12px 16px"}}>
                      <div style={{display:"flex",gap:5}}>
                        {r.status==="confirmed"&&<>
                          <button onClick={()=>updRes(r.id,{status:"seated"})} style={{padding:"5px 10px",borderRadius:6,border:"none",background:"#D1FAE5",color:"#065F46",cursor:"pointer",fontSize:12,fontFamily:"inherit",fontWeight:600}}>Seat</button>
                          <button onClick={()=>updRes(r.id,{status:"noshow"})} style={{padding:"5px 10px",borderRadius:6,border:"none",background:"#FEE2E2",color:"#991B1B",cursor:"pointer",fontSize:12,fontFamily:"inherit",fontWeight:600}}>No-show</button>
                          <button onClick={()=>updRes(r.id,{status:"cancelled"})} style={{padding:"5px 10px",borderRadius:6,border:"none",background:C.cream,color:C.muted,cursor:"pointer",fontSize:12,fontFamily:"inherit"}}>Cancel</button>
                        </>}
                        {r.status==="seated"&&<button onClick={()=>updRes(r.id,{status:"completed"})} style={{padding:"5px 10px",borderRadius:6,border:"none",background:"#DBEAFE",color:"#1E40AF",cursor:"pointer",fontSize:12,fontFamily:"inherit",fontWeight:600}}>Complete</button>}
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MGR_Tables({dayRes,updRes}){
  const[selTable,setSelTable]=useState(null);
  const seated=dayRes.filter(r=>r.status==="seated");
  const confirmed=dayRes.filter(r=>r.status==="confirmed");
  function getTableState(t){const r=seated.find(r=>r.tableId===t.id);return{occupied:!!r,res:r};}
  async function assign(resId,tableId){await updRes(resId,{tableId,status:"seated"});setSelTable(null);}
  const zones=[...new Set(TABLES.map(t=>t.zone))];
  return(
    <div>
      <div style={{display:"flex",gap:16,marginBottom:20,fontSize:13,flexWrap:"wrap"}}>
        {[{color:"#D1FAE5",border:"#059669",label:"Available"},{color:"#FEE2E2",border:"#DC2626",label:"Occupied"},{color:"#FEF9C3",border:"#CA8A04",label:"Selected"}].map(s=>(
          <span key={s.label} style={{display:"flex",alignItems:"center",gap:6}}><span style={{width:12,height:12,borderRadius:"50%",background:s.color,border:`2px solid ${s.border}`,display:"inline-block"}}/>{s.label}</span>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 300px",gap:20}}>
        <div style={{background:C.white,borderRadius:14,border:`1px solid ${C.border}`,padding:24}}>
          {zones.map(zone=>(
            <div key={zone} style={{marginBottom:28}}>
              <h4 style={{margin:"0 0 14px",fontSize:13,fontWeight:600,color:C.muted,textTransform:"uppercase",letterSpacing:1}}>{zone}</h4>
              <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                {TABLES.filter(t=>t.zone===zone).map(t=>{
                  const{occupied,res}=getTableState(t);const isSel=selTable===t.id;
                  return(
                    <button key={t.id} onClick={()=>setSelTable(isSel?null:t.id)} style={{width:96,height:76,borderRadius:12,border:`2px solid ${isSel?"#CA8A04":occupied?"#FCA5A5":"#6EE7B7"}`,background:isSel?"#FEF9C3":occupied?"#FEF2F2":"#F0FDF4",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2,fontFamily:"inherit",transition:"all .15s"}}>
                      <span style={{fontSize:13,fontWeight:700,color:occupied?"#991B1B":"#166534"}}>{t.name}</span>
                      <span style={{fontSize:11,color:occupied?"#B91C1C":"#15803D"}}>{t.seats} seats</span>
                      {res&&<span style={{fontSize:10,color:"#991B1B",fontWeight:600,maxWidth:80,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{res.name}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div style={{background:C.white,borderRadius:14,border:`1px solid ${C.border}`,padding:20}}>
          <h3 style={{margin:"0 0 4px",fontSize:15,fontWeight:600}}>Assign to Table</h3>
          <p style={{fontSize:13,color:C.muted,margin:"0 0 16px"}}>{selTable?`${selTable} selected — pick a guest below`:"Click a table on the floor plan"}</p>
          {confirmed.length===0?<p style={{color:C.muted,fontSize:13}}>No confirmed guests waiting to be seated.</p>:
            confirmed.map(r=>(
              <div key={r.id} style={{background:C.cream,borderRadius:10,padding:14,marginBottom:10}}>
                <p style={{margin:"0 0 3px",fontWeight:600,fontSize:14}}>{r.name}</p>
                <p style={{margin:"0 0 10px",fontSize:12,color:C.muted}}>{r.time} · {r.guests} guests · {r.zone}</p>
                {selTable?(
                  <button onClick={()=>assign(r.id,selTable)} style={{padding:"7px 16px",borderRadius:8,border:"none",background:C.primary,color:"#fff",cursor:"pointer",fontSize:13,fontFamily:"inherit",fontWeight:600}}>Assign → {selTable}</button>
                ):(
                  <span style={{fontSize:11,color:C.light}}>Select a table first</span>
                )}
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}

function MGR_Guests({guests,allRes}){
  const[q,setQ]=useState("");
  const shown=guests.filter(g=>g.name.toLowerCase().includes(q.toLowerCase())||g.phone.includes(q));
  return(
    <div>
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by name or phone..." style={{...INP,maxWidth:400,marginBottom:20}}/>
      {shown.length===0?<p style={{color:C.muted}}>No guests yet. They appear automatically when bookings are made.</p>:(
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
          {shown.map(g=>{
            const gRes=allRes.filter(r=>r.phone===g.phone);
            return(
              <div key={g.id} style={{background:C.white,borderRadius:14,border:`1px solid ${C.border}`,padding:20}}>
                <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
                  <div style={{width:44,height:44,borderRadius:"50%",background:C.primary,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:17}}>{g.name.charAt(0).toUpperCase()}</div>
                  <div style={{flex:1,minWidth:0}}>
                    <p style={{margin:0,fontWeight:600,fontSize:15,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{g.name}</p>
                    <p style={{margin:0,fontSize:13,color:C.muted}}>{g.phone}</p>
                  </div>
                  {g.visits>=5&&<span style={{padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:600,background:"#FEF3C7",color:"#92400E",flexShrink:0}}>⭐ VIP</span>}
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                  <div style={{background:C.cream,borderRadius:8,padding:"8px 12px"}}><p style={{margin:0,fontSize:11,color:C.muted}}>Visits</p><p style={{margin:0,fontSize:20,fontWeight:700}}>{g.visits}</p></div>
                  <div style={{background:C.cream,borderRadius:8,padding:"8px 12px"}}><p style={{margin:0,fontSize:11,color:C.muted}}>Last Visit</p><p style={{margin:0,fontSize:13,fontWeight:600}}>{g.lastVisit?fmtDate(g.lastVisit):"—"}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MGR_Analytics({allRes,guests}){
  const td=today();
  const thisMonth=allRes.filter(r=>r.date?.startsWith(td.slice(0,7)));
  const noShows=thisMonth.filter(r=>r.status==="noshow").length;
  const done=thisMonth.filter(r=>r.status==="completed").length;
  const cancelled=thisMonth.filter(r=>r.status==="cancelled").length;
  const covers=thisMonth.reduce((s,r)=>s+r.guests,0);
  const byTime={};thisMonth.forEach(r=>{byTime[r.time]=(byTime[r.time]||0)+1;});
  const byZone={};thisMonth.forEach(r=>{byZone[r.zone||"Unknown"]=(byZone[r.zone||"Unknown"]||0)+1;});
  const byOcc={};thisMonth.filter(r=>r.occasion).forEach(r=>{byOcc[r.occasion]=(byOcc[r.occasion]||0)+1;});
  const peak=Object.entries(byTime).sort((a,b)=>b[1]-a[1])[0];
  const barMax=Math.max(...Object.values(byTime),1);
  return(
    <div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:28}}>
        <StatCard label="Bookings This Month" value={thisMonth.length}/>
        <StatCard label="Total Covers" value={covers} color={C.pl}/>
        <StatCard label="Completed" value={done} color="#059669"/>
        <StatCard label="No-Shows" value={noShows} color="#DC2626"/>
        <StatCard label="Cancellations" value={cancelled} color="#D97706"/>
        <StatCard label="Guests in CRM" value={guests.length} color="#7C3AED"/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
        <div style={{background:C.white,borderRadius:14,border:`1px solid ${C.border}`,padding:24}}>
          <h3 style={{margin:"0 0 4px",fontSize:15,fontWeight:600}}>Bookings by Time Slot</h3>
          <p style={{margin:"0 0 18px",fontSize:13,color:C.muted}}>Peak: {peak?`${peak[0]} (${peak[1]} bookings)`:"No data yet"}</p>
          {Object.keys(byTime).length===0?<p style={{color:C.muted,fontSize:13,textAlign:"center",padding:20}}>No data yet</p>:
            Object.entries(byTime).sort((a,b)=>a[0].localeCompare(b[0])).map(([t,n])=>(
              <div key={t} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                <span style={{width:48,fontSize:13,color:C.muted,textAlign:"right",flexShrink:0}}>{t}</span>
                <div style={{flex:1,height:26,background:C.cream,borderRadius:6,overflow:"hidden"}}>
                  <div style={{width:`${(n/barMax)*100}%`,height:"100%",background:`linear-gradient(90deg,${C.primary},${C.pl})`,borderRadius:6,display:"flex",alignItems:"center",justifyContent:"flex-end",paddingRight:8,minWidth:28}}>
                    <span style={{fontSize:11,color:"#fff",fontWeight:700}}>{n}</span>
                  </div>
                </div>
              </div>
            ))
          }
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          <div style={{background:C.white,borderRadius:14,border:`1px solid ${C.border}`,padding:24}}>
            <h3 style={{margin:"0 0 14px",fontSize:15,fontWeight:600}}>By Zone</h3>
            {Object.keys(byZone).length===0?<p style={{color:C.muted,fontSize:13}}>No data yet</p>:
              Object.entries(byZone).sort((a,b)=>b[1]-a[1]).map(([z,n])=>(
                <div key={z} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
                  <span style={{fontSize:14}}>{z}</span><span style={{fontWeight:700,fontSize:14,color:C.primary}}>{n}</span>
                </div>
              ))
            }
          </div>
          <div style={{background:C.white,borderRadius:14,border:`1px solid ${C.border}`,padding:24}}>
            <h3 style={{margin:"0 0 14px",fontSize:15,fontWeight:600}}>By Occasion</h3>
            {Object.keys(byOcc).length===0?<p style={{color:C.muted,fontSize:13}}>No data yet</p>:
              Object.entries(byOcc).sort((a,b)=>b[1]-a[1]).map(([o,n])=>(
                <div key={o} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
                  <span style={{fontSize:14}}>{o}</span><span style={{fontWeight:700,fontSize:14,color:C.primary}}>{n}</span>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════
//  LOGIN GATE + ROOT
// ══════════════════════════════════════════
const MANAGER_PIN = "vandhara2026"; // change this to whatever you want

function LoginGate({onLogin}){
  const[pin,setPin]=useState("");
  const[err,setErr]=useState(false);
  const[shake,setShake]=useState(false);

  function attempt(){
    if(pin===MANAGER_PIN){onLogin();}
    else{setErr(true);setShake(true);setPin("");setTimeout(()=>setShake(false),600);}
  }

  return(
    <div style={{minHeight:"100vh",background:"#060E08",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Inter',sans-serif",padding:20}}>
      <link href={FONT} rel="stylesheet"/>
      <div style={{background:C.white,borderRadius:24,padding:"48px 40px",maxWidth:400,width:"100%",boxShadow:"0 24px 80px rgba(0,0,0,.3)",textAlign:"center",transform:shake?"translateX(0)":"none",animation:shake?"shake .5s ease":"none"}}>
        <style>{`@keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}`}</style>
        <div style={{width:56,height:56,borderRadius:16,background:C.primary,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px",color:C.accent}}>
          <Ico.Lock/>
        </div>
        <h1 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:28,color:C.primary,margin:"0 0 6px",fontWeight:600}}>Vandhara Staff</h1>
        <p style={{color:C.muted,fontSize:14,margin:"0 0 32px"}}>Enter your access PIN to continue</p>
        <input
          type="password"
          value={pin}
          onChange={e=>{setPin(e.target.value);setErr(false);}}
          onKeyDown={e=>e.key==="Enter"&&attempt()}
          placeholder="Enter PIN"
          style={{...INP,textAlign:"center",fontSize:18,letterSpacing:4,marginBottom:12,border:`1.5px solid ${err?"#DC2626":C.border}`}}
          autoFocus
        />
        {err&&<p style={{color:"#DC2626",fontSize:13,margin:"0 0 12px"}}>Incorrect PIN. Try again.</p>}
        <button onClick={attempt} style={{width:"100%",padding:"15px",background:C.primary,color:"#fff",border:"none",borderRadius:12,fontSize:16,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 6px 20px rgba(27,67,50,.3)"}}>
          Access Dashboard
        </button>
        <p style={{color:C.light,fontSize:12,marginTop:20}}>Vandhara Hospitality · Staff Portal</p>
      </div>
    </div>
  );
}

export default function App(){
  const[auth,setAuth]=useState(false);
  if(!auth)return <LoginGate onLogin={()=>setAuth(true)}/>;
  return <ManagerApp onCustomer={null}/>;
}

