import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import Uploads from "./pages/Uploads";
import "./styles.css";
function PublicOnly({ mode }) { const { user, loading } = useAuth(); if (loading) return <div className="center-screen">Loading...</div>; return user ? <Navigate to="/dashboard" replace/> : <AuthPage mode={mode}/>; }
function AppRoutes() { return <Routes>
  <Route path="/login" element={<PublicOnly mode="login"/>}/><Route path="/register" element={<PublicOnly mode="register"/>}/>
  <Route element={<ProtectedRoute/>}><Route element={<Layout/>}><Route path="/dashboard" element={<Dashboard/>}/><Route path="/uploads" element={<Uploads/>}/></Route></Route>
  <Route path="*" element={<Navigate to="/dashboard" replace/>}/>
</Routes>; }
export default function App() { return <BrowserRouter><AuthProvider><AppRoutes/></AuthProvider></BrowserRouter>; }