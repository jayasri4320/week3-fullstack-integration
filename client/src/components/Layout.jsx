import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { CheckSquare, Image, LogOut, LayoutDashboard } from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function Layout() {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  function signOut() { logout(); navigate("/login"); }
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><CheckSquare size={22}/></span><span>TaskFlow<small>WEEK 3 PROJECT</small></span></div>
      <div className="nav-label">WORKSPACE</div>
      <NavLink to="/dashboard"><LayoutDashboard size={18}/> Task Manager</NavLink>
      <NavLink to="/uploads"><Image size={18}/> Image Uploads</NavLink>
      <div className="sidebar-bottom"><div className="user-chip"><div className="avatar">{user?.name?.[0]?.toUpperCase()}</div><div className="user-info"><b>{user?.name}</b><small>{user?.email}</small></div></div><button className="logout-btn" onClick={signOut}><LogOut size={17}/> Sign out</button></div>
    </aside>
    <main className="main-area"><header className="topbar"><span>Personal workspace</span><span className="online-dot">● &nbsp;Connected</span></header><div className="page-content"><Outlet/></div></main>
  </div>;
}