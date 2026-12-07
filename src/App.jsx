import React, { useMemo, useState } from "react";
import {
  Zap, UserRound, ShieldCheck, ClipboardList, LogOut, Search, Map as MapIcon,
  Flag, Download, MapPin, CheckCircle2, X
} from "lucide-react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import initialStations from "./data/stations.js";

const roleInfo = {
  user: { label: "Utilisateur", desc: "Consulter les bornes", icon: UserRound },
  manager: { label: "Gestionnaire de borne", desc: "Gérer la disponibilité", icon: ClipboardList },
  admin: { label: "Administrateur", desc: "Piloter la plateforme", icon: ShieldCheck }
};

function App() {
  const [role, setRole] = useState("user");
  const [logged, setLogged] = useState(false);
  const [stations, setStations] = useState(initialStations);
  const [selected, setSelected] = useState(null);

  const stats = useMemo(() => stations.reduce((acc, station) => {
    acc.total += 1;
    acc[station.status] += 1;
    return acc;
  }, { total: 0, available: 0, occupied: 0, reserved: 0 }), [stations]);

  function updateStatus(id, status) {
    setStations(old => old.map(s => s.id === id ? {...s, status} : s));
  }

  if (!logged) {
    return <Login role={role} setRole={setRole} onLogin={() => setLogged(true)} />;
  }

  return (
    <div className="app-shell">
      <Header role={role} setRole={setRole} onLogout={() => {setLogged(false); setSelected(null);}} />
      {role === "admin" && <AdminDashboard stats={stats} stations={stations} />}
      {role === "manager" && <ManagerDashboard stations={stations} updateStatus={updateStatus} />}
      {role === "user" && <UserDashboard stations={stations} selected={selected} setSelected={setSelected} />}
    </div>
  );
}

function Brand({light=false}) {
  return <div className={`brand ${light ? "brand-light" : ""}`}>
    <div className="brand-mark"><Zap size={23} fill="currentColor" /></div>
    <div><strong>Voltrak</strong><span>EV Charging Network</span></div>
  </div>;
}

function Login({role, setRole, onLogin}) {
  const [email, setEmail] = useState("demo@evtunisia.tn");
  const [password, setPassword] = useState("demo1234");
  return <main className="login-page">
    <section className="login-visual">
      <Brand light />
      <div className="visual-copy">
        <span className="eyebrow-pill">PLATEFORME NATIONALE</span>
        <h1>La recharge électrique, simplement à portée.</h1>
        <p>Trouvez, gérez et pilotez les points de recharge en Tunisie.</p>
      </div>
    </section>
    <section className="login-panel">
      <div className="login-form">
        <span className="section-kicker">BIENVENUE</span>
        <h2>Se connecter</h2>
        <p className="muted">Choisissez votre rôle puis accédez à votre espace.</p>
        <label className="field-label">Rôle</label>
        <div className="role-grid">
          {Object.entries(roleInfo).map(([key, info]) => {
            const Icon = info.icon;
            return <button key={key} className={`role-card ${role===key ? "active" : ""}`} onClick={() => setRole(key)}>
              <Icon size={21}/><b>{info.label}</b><small>{info.desc}</small>
              <span className="radio-dot"/>
            </button>;
          })}
        </div>
        <label className="field-label" htmlFor="email">Adresse e-mail</label>
        <input id="email" className="text-input" value={email} onChange={e=>setEmail(e.target.value)} type="email"/>
        <label className="field-label" htmlFor="password">Mot de passe</label>
        <input id="password" className="text-input" value={password} onChange={e=>setPassword(e.target.value)} type="password"/>
        <button className="primary-btn full-btn" onClick={onLogin}>Continuer en tant que {roleInfo[role].label.toLowerCase()} <span>→</span></button>
        <p className="demo-note">Mode démonstration — aucune authentification serveur requise.</p>
      </div>
    </section>
  </main>;
}

function Header({role, setRole, onLogout}) {
  return <header className="topbar">
    <Brand light />
    <div className="topbar-context">
      <small>{role === "admin" ? "CONSOLE GLOBALE" : role === "manager" ? "ESPACE OPÉRATIONNEL" : "RÉSEAU NATIONAL"}</small>
      <b>{role === "admin" ? "Administration" : role === "manager" ? "Gestionnaire de bornes" : "Localisation des bornes"}</b>
    </div>
    <nav className="role-nav">
      {Object.entries(roleInfo).map(([key, info]) => <button key={key} className={role===key ? "selected" : ""} onClick={()=>setRole(key)}>{info.label}</button>)}
    </nav>
    <button className="logout-btn" title="Déconnexion" onClick={onLogout}><LogOut size={19}/></button>
  </header>;
}

function StatCard({label, value, note, dark=false, icon}) {
  return <div className={`stat-card ${dark ? "stat-dark" : ""}`}>
    <div><span>{label}</span><strong>{value}</strong>{note && <small>{note}</small>}</div>
    {icon && <div className="stat-icon">{icon}</div>}
  </div>;
}

function AdminDashboard({stats, stations}) {
  const [notice, setNotice] = useState("");
  function exportReport() {
    const rows = ["ID,Ville,Gouvernorat,Puissance,Type,État", ...stations.map(s=>`${s.id},${s.city},${s.governorate},${s.power} kW,${s.type},${s.status}`)];
    const blob = new Blob([rows.join("\n")], {type:"text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href=url; a.download="rapport-ev-tunisia.csv"; a.click();
    URL.revokeObjectURL(url); setNotice("Rapport CSV exporté.");
  }
  return <main className="content">
    <section className="page-heading">
      <div><span className="section-kicker">VUE D’ENSEMBLE</span><h1>Tableau de bord administrateur</h1></div>
      <button className="dark-btn" onClick={exportReport}><Download size={17}/> Exporter le rapport</button>
    </section>
    {notice && <div className="notice"><CheckCircle2 size={16}/>{notice}</div>}
    <section className="stats-grid four">
      <StatCard dark label="Bornes enregistrées" value={stats.total} icon={<Zap size={25} fill="currentColor"/>}/>
      <StatCard label="Disponibles" value={stats.available} note="Opérationnelles"/>
      <StatCard label="Réservées" value={stats.reserved} note="Accès réservé"/>
      <StatCard label="Occupées" value={stats.occupied} note="En utilisation"/>
    </section>
    <section className="panel network-panel">
      <span className="panel-kicker">RÉPARTITION</span><h3>État du réseau</h3>
      <Progress label="Disponible" value={stats.available} total={stats.total} color="green"/>
      <Progress label="Réservée" value={stats.reserved} total={stats.total} color="blue"/>
      <Progress label="Occupée" value={stats.occupied} total={stats.total} color="red"/>
    </section>
  </main>;
}

function Progress({label,value,total,color}) {
  return <div className="progress-block">
    <div className="progress-label"><span>{label}</span><b>{value}</b></div>
    <div className="progress-track"><div className={`progress-fill ${color}`} style={{width:`${total ? value/total*100 : 0}%`}}/></div>
  </div>;
}

function ManagerDashboard({stations, updateStatus}) {
  const [query,setQuery] = useState("");
  const [filter,setFilter] = useState("all");
  const [showAll,setShowAll] = useState(false);
  const filtered = useMemo(()=>stations.filter(s=>{
    const matches = `${s.city} ${s.governorate}`.toLowerCase().includes(query.toLowerCase());
    return matches && (filter==="all" || s.status===filter);
  }),[stations,query,filter]);
  const counts = useMemo(()=>stations.reduce((a,s)=>(a[s.status]++,a),{available:0,occupied:0,reserved:0}),[stations]);
  return <main className="content">
    <section className="page-heading manager-heading">
      <div><span className="section-kicker">GESTION EN TEMPS RÉEL</span><h1>Surveillance des bornes</h1><p className="muted">Confirmez les disponibilités et indiquez si une borne est réservée.</p></div>
      <div className="heading-actions"><button className={`outline-btn ${showAll?"chosen":""}`} onClick={()=>{setFilter("all");setShowAll(true)}}>Toutes les bornes</button><button className={`outline-btn ${filter==="available"?"chosen":""}`} onClick={()=>{setFilter("available");setShowAll(false)}}>Disponibles</button></div>
    </section>
    <section className="stats-grid three">
      <StatCard label="Bornes disponibles" value={counts.available} note="Prêtes à la recharge"/>
      <StatCard label="Bornes réservées" value={counts.reserved} note="Réservation active"/>
      <StatCard label="Bornes occupées" value={counts.occupied} note="En utilisation"/>
    </section>
    <section className="toolbar">
      <div className="search-box"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une borne ou un gouvernorat..."/></div>
      <div className="filter-tabs">
        {[["all","Tous"],["available","Disponible"],["occupied","Occupée"],["reserved","Réservée"]].map(([v,l])=><button key={v} className={filter===v?"active":""} onClick={()=>{setFilter(v);setShowAll(v==="all")}}>{l}</button>)}
      </div>
    </section>
    <section className="panel manager-table">
      <StationTable stations={filtered} onStatus={updateStatus}/>
      {filtered.length===0 && <div className="empty-state">Aucune borne ne correspond à votre recherche.</div>}
    </section>
  </main>;
}

function StationTable({stations,onStatus,compact=false}) {
  return <div className="table-scroll"><table>
    <thead><tr><th>BORNE</th><th>DISPONIBILITÉ</th><th>RÉSERVATION</th>{!compact && <th>ACTIONS</th>}</tr></thead>
    <tbody>{stations.map(s=><tr key={s.id}>
      <td><div className="station-cell"><div className="station-icon"><Zap size={19} fill="currentColor"/></div><div><b>{s.city}</b><small>{s.power} kW · {s.type}</small></div></div></td>
      <td><Status status={s.status}/></td><td><span className="reservation-tag">{s.status==="reserved"?"Réservée":"Libre"}</span></td>
      {!compact && <td><div className="action-buttons">
        <button className="small-primary" onClick={()=>onStatus(s.id,"reserved")}>Réserver</button>
        {s.status==="occupied" ? <button className="small-outline" onClick={()=>onStatus(s.id,"available")}>Marquer disponible</button> : <button className="small-outline" onClick={()=>onStatus(s.id,"occupied")}>Marquer occupée</button>}
      </div></td>}
    </tr>)}</tbody>
  </table></div>;
}

function Status({status}) {
  const label = status==="available"?"Disponible":status==="occupied"?"Occupée":"Réservée";
  return <span className={`status-pill ${status}`}><i/>{label}</span>;
}

function UserDashboard({stations,selected,setSelected}) {
  const [query,setQuery] = useState("");
  const [filter,setFilter] = useState("all");
  const [view,setView] = useState("map");
  const [satellite,setSatellite] = useState(false);
  const filtered = useMemo(()=>stations.filter(s=>{
    const matches = `${s.city} ${s.governorate}`.toLowerCase().includes(query.toLowerCase());
    return matches && (filter==="all" || s.status===filter);
  }),[stations,query,filter]);
  const totals = stations.reduce((a,s)=>(a[s.status]++,a),{available:0,occupied:0,reserved:0});
  const governorateCount = new Set(stations.map(s=>s.governorate)).size;
  return <main className="user-content">
    <div className="user-toolbar">
      <div className="user-tabs"><button className={view==="map"?"active":""} onClick={()=>setView("map")}><MapIcon size={17}/> Carte</button><button className={view==="list"?"active":""} onClick={()=>setView("list")}><Flag size={17}/> Gouvernorats <b>{governorateCount}</b></button></div>
    </div>
    <section className="user-searchbar">
      <div className="search-box"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une ville ou un gouvernorat..."/></div>
      <div className="filter-tabs">
        {[["all","Tous"],["available","Disponible"],["occupied","Occupée"]].map(([v,l])=><button key={v} className={filter===v?"active":""} onClick={()=>setFilter(v)}>{l}</button>)}
      </div>
      <strong className="total-count">{filtered.length} emplacements</strong>
    </section>
    {view==="map" ? <section className="map-layout">
      <div className="map-card">
        <div className="map-switch"><button className={!satellite?"active":""} onClick={()=>setSatellite(false)}>Plan</button><button className={satellite?"active":""} onClick={()=>setSatellite(true)}>Satellite</button></div>
        <MapContainer center={[34.2,9.5]} zoom={6} scrollWheelZoom={true} className="leaflet-map">
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url={satellite ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"}/>
          {filtered.map(s=><CircleMarker key={s.id} center={[s.lat,s.lng]} radius={8} pathOptions={{color:"#ffffff",weight:2,fillColor:s.status==="available"?"#15966b":s.status==="occupied"?"#e35f61":"#397bd5",fillOpacity:1}} eventHandlers={{click:()=>setSelected(s)}}>
            <Popup><b>{s.city}</b><br/>{s.power} kW · {s.type}<br/><Status status={s.status}/></Popup>
          </CircleMarker>)}
        </MapContainer>
        <div className="map-legend"><span><i className="green-dot"/> Disponible</span><span><i className="red-dot"/> Occupée</span><span><i className="blue-dot"/> Réservée</span></div>
      </div>
      <aside className="details-panel">
        {selected ? <><button className="close-detail" onClick={()=>setSelected(null)}><X size={18}/></button><div className="detail-pin"><MapPin size={25}/></div><span className="panel-kicker">DÉTAIL DE LA BORNE</span><h2>{selected.city}</h2><Status status={selected.status}/><div className="detail-list"><div><span>Gouvernorat</span><b>{selected.governorate}</b></div><div><span>Puissance</span><b>{selected.power} kW</b></div><div><span>Type</span><b>{selected.type}</b></div><div><span>Adresse</span><b>{selected.address}</b></div></div><button className="primary-btn full-btn" onClick={()=>alert("Demande de réservation enregistrée (démo).")}>Réserver cette borne</button></>
        : <><div className="detail-pin"><MapPin size={25}/></div><h3>Sélectionnez un point</h3><p className="muted">Cliquez sur un marqueur pour afficher ses informations.</p><div className="map-summary"><div><b>{totals.available}</b><span>Disponibles</span></div><div><b>{totals.occupied}</b><span>Occupées</span></div><div><b>{filtered.length}</b><span>Résultats</span></div></div></>}
      </aside>
    </section> : <section className="panel governorate-list">
      <div className="panel-title-row"><div><span className="panel-kicker">EXPLORER LE RÉSEAU</span><h3>Bornes par gouvernorat</h3></div></div>
      <div className="governorate-grid">{filtered.map(s=><button className="governorate-card" key={s.id} onClick={()=>{setSelected(s);setView("map")}}><MapPin size={19}/><b>{s.governorate}</b><span>{s.city} · {s.power} kW</span><Status status={s.status}/></button>)}</div>
    </section>}
    <footer className="user-footer"><span>Voltrak · Démonstration EV Tunisia</span><span>Carte : OpenStreetMap</span></footer>
  </main>;
}

export default App;
