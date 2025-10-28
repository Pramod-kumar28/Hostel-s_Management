// src/Complaints.jsx
import React, { useEffect, useRef, useState } from "react";
import axiosClient from "../Utils/axiosClient";
import { FaPlus, FaExclamationTriangle, FaSignInAlt } from "react-icons/fa";
import { Link } from "react-router-dom";

const DEFAULT_API = {
  FETCH: "/api/v1/complaints",
  SEND: "/api/v1/complaints",
};

const useIsMobile = (bp = 768) => {
  const [m, setM] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia(`(max-width:${bp}px)`).matches
      : false
  );
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia(`(max-width:${bp}px)`);
    const onChange = () => setM(mq.matches);
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", onChange);
      else mq.removeListener(onChange);
    };
  }, [bp]);
  return m;
};

export default function Complaints({ api = {} }) {
  const cfg = { ...DEFAULT_API, ...api };
  const isMobile = useIsMobile(768);

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [errorDetails, setErrorDetails] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [modalValues, setModalValues] = useState({
    title: "",
    reporter: "",
    category: "MAINTENANCE",
    priority: "MEDIUM",
    description: "",
  });
  const [sending, setSending] = useState(false);
  const [serverErrors, setServerErrors] = useState(null);

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Check for dark mode
  useEffect(() => {
    const checkDarkMode = () => {
      const isDark = document.documentElement.getAttribute('data-bs-theme') === 'dark' ||
                    document.documentElement.classList.contains('dark-mode') ||
                    window.matchMedia('(prefers-color-scheme: dark)').matches;
      setDarkMode(isDark);
    };

    checkDarkMode();
    
    // Listen for theme changes
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-bs-theme', 'class']
    });

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', checkDarkMode);

    return () => {
      observer.disconnect();
      mediaQuery.removeEventListener('change', checkDarkMode);
    };
  }, []);

  /* Check authentication status */
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem("token");
      const refresh = localStorage.getItem("refresh");
      setIsAuthenticated(!!(token || refresh));
    };

    checkAuth();
    const handleAuthChange = () => checkAuth();
    window.addEventListener("auth:logout", handleAuthChange);
    window.addEventListener("storage", handleAuthChange);

    return () => {
      window.removeEventListener("auth:logout", handleAuthChange);
      window.removeEventListener("storage", handleAuthChange);
    };
  }, []);

  /* Prevent background scroll when modal is open */
  useEffect(() => {
    document.body.classList.toggle("complaints-modal-open", showModal);
    return () => document.body.classList.remove("complaints-modal-open");
  }, [showModal]);

  /* ---------- helpers ---------- */
  function sortComplaintsAsc(list) {
    if (!Array.isArray(list)) return [];
    return list.slice().sort((a, b) => {
      const ta = a.createdAt ?? a.created_at ?? a.ts ?? a.timestamp ?? a.date ?? null;
      const tb = b.createdAt ?? b.created_at ?? b.ts ?? b.timestamp ?? b.date ?? null;
      const pa = parseDateOrId(ta, a.id ?? a._id);
      const pb = parseDateOrId(tb, b.id ?? b._id);
      return pa - pb;
    });
  }

  function parseDateOrId(val, id) {
    if (!val && (id !== undefined && id !== null)) {
      const n = Number(String(id).replace(/\D/g, ""));
      if (!Number.isNaN(n)) return n;
      return 0;
    }
    const parsed = Date.parse(val);
    if (!isNaN(parsed)) return parsed;
    const n = Number(String(val).replace(/\D/g, ""));
    if (!isNaN(n)) return n;
    return 0;
  }

  function extractArray(payload) {
    if (!payload) return [];
    if (Array.isArray(payload)) return payload;
    if (payload.complaints && Array.isArray(payload.complaints)) return payload.complaints;
    if (payload.data && Array.isArray(payload.data)) return payload.data;
    if (payload.results && Array.isArray(payload.results)) return payload.results;
    const arr = Object.values(payload).find((v) => Array.isArray(v));
    if (Array.isArray(arr)) return arr;
    return [];
  }

  function normalizeStatus(raw) {
    if (!raw && raw !== 0) return "Pending";
    const s = String(raw).trim().toUpperCase();
    if (s === "OPEN") return "Pending";
    if (s === "CLOSED") return "Resolved";
    if (s === "PENDING") return "Pending";
    if (s === "RESOLVED") return "Resolved";
    if (s === "IN_PROGRESS" || s === "IN-PROGRESS" || s === "IN PROGRESS") return "In Progress";
    if (s === "REJECTED") return "Rejected";
    return String(raw).charAt(0).toUpperCase() + String(raw).slice(1);
  }

  /* Fetch complaints */
  const fetchComplaints = async () => {
    try {
      setError(null);
      setErrorDetails(null);
      setLoading(true);

      const res = await axiosClient.get(cfg.FETCH);
      if (!mountedRef.current) return;
      const payload = res?.data;
      const list = extractArray(payload) || [];

      const transformed = list.map((c) => ({
        ...c,
        status: normalizeStatus(c.status ?? c.state ?? c.stage),
      }));

      const sorted = sortComplaintsAsc(transformed);
      setComplaints(sorted);
      setIsAuthenticated(true);
    } catch (err) {
      if (!mountedRef.current) return;

      console.error("Fetch complaints failed:", err?.response?.data || err?.message || err);
      const status = err?.response?.status;
      const data = err?.response?.data;

      if (status === 401 || status === 403) {
        setIsAuthenticated(false);
        setError("Authentication Required");
        setErrorDetails({
          message: data?.message || data?.detail || "Please sign in to view your complaints",
          status: status,
          redirectToLogin: true
        });
      } else {
        setError("Failed to load complaints");
        setErrorDetails({
          message: data?.message || data?.detail || err?.message || "Unable to connect to server"
        });
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.FETCH]);

  /* Submit complaint */
  const submitComplaint = async () => {
    const title = modalValues.title?.trim();
    const description = modalValues.description?.trim();
    if (!title || !description) {
      alert("Please enter Title and Description.");
      return;
    }

    const payload = {
      title,
      description,
      category: modalValues.category || "MAINTENANCE",
      priority: modalValues.priority || "MEDIUM",
    };

    setSending(true);
    setServerErrors(null);

    try {
      const res = await axiosClient.post(cfg.SEND, payload);
      const saved = res?.data ?? null;

      if (saved && (saved.id || saved._id || saved.title)) {
        const transformedComplaint = {
          ...saved,
          status: normalizeStatus(saved.status ?? saved.state ?? saved.stage),
        };
        setComplaints((prev) => sortComplaintsAsc([...(prev || []), transformedComplaint]));
      } else {
        await fetchComplaints();
      }

      setModalValues({ title: "", reporter: "", category: "MAINTENANCE", priority: "MEDIUM", description: "" });
      setShowModal(false);
    } catch (err) {
      console.error("Send complaint failed:", err?.response?.data || err?.message || err);

      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        setIsAuthenticated(false);
        setServerErrors(["Please sign in to submit a complaint"]);
      } else {
        let details = null;
        try {
          const body = err?.response?.data;
          if (body && Array.isArray(body.detail)) details = body.detail;
          else if (body && body.detail) details = [body.detail];
          else if (body && body.errors) details = [JSON.stringify(body.errors)];
          else details = [String(err?.message || "Unknown error")];
        } catch {
          details = [String(err?.message || "Unknown error")];
        }
        setServerErrors(details);
      }
      setShowModal(true);
    } finally {
      setSending(false);
    }
  };

  const formatDate = (val) => {
    try {
      if (!val) return "-";
      return new Date(val).toLocaleString();
    } catch {
      return String(val);
    }
  };

  /* ---------- Dynamic CSS with Dark Mode Support ---------- */
  const complaintsCss = `
    .complaints-scope body.complaints-modal-open { overflow: hidden; }
    
    .complaints-scope .complaints-wrapper {
      display: grid;
      grid-template-columns: 1fr;
      gap: 18px;
    }

    .complaints-scope .complaints-card {
      background: ${darkMode ? 'linear-gradient(180deg, #1e293b, #1a2438)' : 'linear-gradient(180deg, #ffffff, #fbfdff)'};
      border-radius: 14px;
      padding: 20px;
      box-shadow: ${darkMode ? '0 8px 30px rgba(0,0,0,0.4)' : '0 8px 30px rgba(2,6,23,0.06)'};
      border: 1px solid ${darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(2,6,23,0.03)'};
      overflow: hidden;
      transition: all 0.3s ease;
    }

    .complaints-scope .complaints-header {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: center;
      padding-bottom: 12px;
      border-bottom: 1px solid ${darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(2,6,23,0.04)'};
      margin-bottom: 14px;
    }

    .complaints-scope .complaints-title {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    
    .complaints-scope .complaints-title h5 {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      color: ${darkMode ? '#f1f5f9' : '#0b1220'};
    }
    
    .complaints-scope .complaints-sub {
      font-size: 13px;
      color: ${darkMode ? '#94a3b8' : '#475569'};
    }

    .complaints-scope .complaints-actions { 
      display: flex; 
      gap: 8px; 
      align-items: center; 
    }

    .complaints-scope .complaints-btn-primary { 
      background: linear-gradient(90deg, #3b82f6, #2563eb); 
      color: white; 
      border: none; 
      padding: 8px 14px; 
      border-radius: 10px; 
      cursor: pointer; 
      display: inline-flex; 
      gap: 8px; 
      align-items: center; 
      transition: all 0.2s ease;
      font-size: 14px;
      white-space: nowrap;
    }
    
    .complaints-scope .complaints-btn-primary:hover {
      background: linear-gradient(90deg, #2563eb, #1d4ed8);
      transform: translateY(-1px);
    }
    
    .complaints-scope .complaints-btn-primary:disabled {
      background: #475569;
      cursor: not-allowed;
      transform: none;
    }

    .complaints-scope .complaints-btn-outline { 
      background: transparent; 
      border: 1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.06)'}; 
      color: ${darkMode ? '#cbd5e1' : '#475569'};
      padding: 8px 12px; 
      border-radius: 10px; 
      cursor: pointer; 
      transition: all 0.2s ease;
      font-size: 14px;
    }
    
    .complaints-scope .complaints-btn-outline:hover {
      background: ${darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.04)'};
    }

    /* Table Styles for Horizontal Scrolling */
    .complaints-scope .complaints-table-container {
      width: 100%;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      border-radius: 10px;
    }

    .complaints-scope .complaints-table {
      width: 100%;
      min-width: ${isMobile ? '600px' : '100%'};
      border-collapse: collapse;
      font-size: 14px;
    }

    .complaints-scope .complaints-table thead th {
      text-align: left;
      padding: 16px 12px;
      font-size: 13px;
      color: ${darkMode ? '#94a3b8' : '#334155'};
      font-weight: 700;
      background: ${darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(2,6,23,0.02)'};
      border-bottom: 2px solid ${darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(2,6,23,0.04)'};
      text-transform: uppercase;
      letter-spacing: 0.6px;
      white-space: nowrap;
      position: sticky;
      top: 0;
      z-index: 10;
    }

    .complaints-scope .complaints-table tbody td {
      padding: 16px 12px;
      vertical-align: middle;
      border-bottom: 1px solid ${darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(2,6,23,0.03)'};
      color: ${darkMode ? '#e2e8f0' : '#0f1724'};
      font-weight: 600;
      white-space: nowrap;
      background: transparent;
    }

    .complaints-scope .complaints-table tbody tr:nth-child(even) td {
      background: ${darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(2,6,23,0.01)'};
    }

    .complaints-scope .complaints-table tbody tr:hover td {
      background: ${darkMode ? 'rgba(59,130,246,0.08)' : 'rgba(59,130,246,0.03)'};
    }

    .complaints-scope .complaints-priority-badge {
      display: inline-block;
      font-weight: 700;
      font-size: 11px;
      padding: 6px 10px;
      border-radius: 8px;
      color: ${darkMode ? '#f1f5f9' : '#0b1220'};
      background: ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.04)'};
      border: 1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.03)'};
      text-transform: uppercase;
      min-width: 70px;
      text-align: center;
    }

    /* STATUS BADGES */
    .complaints-scope .complaints-status-badge {
      display: inline-block;
      font-weight: 800;
      font-size: 11px;
      padding: 8px 10px;
      border-radius: 12px;
      min-width: 85px;
      text-align: center;
      color: ${darkMode ? '#f8fafc' : '#0b1220'};
      box-shadow: none;
      border: 1px solid transparent;
    }

    /* Pending -> light dark orange color */
    .complaints-scope .complaints-status-Pending {
      background: ${darkMode ? 'linear-gradient(180deg, #7c2d12, #9a3412)' : 'linear-gradient(180deg, #fed7aa, #fdba74)'};
      color: ${darkMode ? '#fed7aa' : '#92400e'};
      border-color: ${darkMode ? 'rgba(251, 146, 60, 0.3)' : 'rgba(251, 146, 60, 0.3)'};
    }

    /* Resolved -> light green background */
    .complaints-scope .complaints-status-Resolved {
      background: ${darkMode ? 'linear-gradient(180deg, #065f46, #047857)' : 'linear-gradient(180deg, #ecfdf5, #f0fdf4)'};
      color: ${darkMode ? '#a7f3d0' : '#065f46'};
      border-color: ${darkMode ? 'rgba(16,185,129,0.3)' : 'rgba(16,185,129,0.12)'};
    }

    /* In Progress -> light blue */
    .complaints-scope .complaints-status-In-Progress,
    .complaints-scope .complaints-status-In\\ Progress {
      background: ${darkMode ? 'linear-gradient(180deg, #1e40af, #1d4ed8)' : 'linear-gradient(180deg, #eff6ff, #eef2ff)'};
      color: ${darkMode ? '#bfdbfe' : '#1e40af'};
      border-color: ${darkMode ? 'rgba(59,130,246,0.3)' : 'rgba(59,130,246,0.12)'};
    }

    .complaints-scope .complaints-status-Rejected {
      background: ${darkMode ? 'linear-gradient(180deg, #7f1d1d, #991b1b)' : 'linear-gradient(180deg, #fff1f2, #fff5f5)'};
      color: ${darkMode ? '#fecaca' : '#7f1d1d'};
      border-color: ${darkMode ? 'rgba(239,68,68,0.3)' : 'rgba(239,68,68,0.08)'};
    }

    .complaints-scope .complaints-empty-state {
      text-align: center;
      padding: 60px 20px;
      color: ${darkMode ? '#94a3b8' : '#64748b'};
      background: transparent;
    }

    .complaints-scope .complaints-empty-icon {
      font-size: 48px;
      margin-bottom: 12px;
      color: ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)'};
    }

    .complaints-scope .complaints-loading-state { 
      padding: 40px 12px; 
      text-align: center; 
      color: ${darkMode ? '#94a3b8' : '#475569'}; 
    }

    .complaints-scope .complaints-auth-required-container { 
      background: ${darkMode ? 'linear-gradient(135deg, #1e293b, #334155)' : 'linear-gradient(135deg, #fff7ed, #fffbeb)'};
      border: 1px solid ${darkMode ? 'rgba(251, 146, 60, 0.15)' : 'rgba(249, 115, 22, 0.08)'};
      border-radius: 14px;
      padding: 32px 20px;
      text-align: center;
      margin: 20px 0;
      box-shadow: ${darkMode ? '0 6px 22px rgba(0,0,0,0.3)' : '0 6px 22px rgba(15,23,42,0.04)'};
    }

    /* Scrollbar Styling */
    .complaints-scope .complaints-table-container::-webkit-scrollbar {
      height: 8px;
    }

    .complaints-scope .complaints-table-container::-webkit-scrollbar-track {
      background: ${darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(2,6,23,0.02)'};
      border-radius: 4px;
    }

    .complaints-scope .complaints-table-container::-webkit-scrollbar-thumb {
      background: ${darkMode ? 'rgba(255,255,255,0.2)' : 'rgba(2,6,23,0.1)'};
      border-radius: 4px;
    }

    .complaints-scope .complaints-table-container::-webkit-scrollbar-thumb:hover {
      background: ${darkMode ? 'rgba(255,255,255,0.3)' : 'rgba(2,6,23,0.2)'};
    }

    /* Mobile Optimizations */
    @media (max-width: 768px) {
      .complaints-scope .complaints-header { 
        flex-direction: column; 
        align-items: flex-start; 
        gap: 12px; 
      }
      
      .complaints-scope .complaints-actions {
        width: 100%;
        justify-content: space-between;
      }
      
      .complaints-scope .complaints-btn-primary {
        flex: 1;
        justify-content: center;
        font-size: 13px;
        padding: 10px 12px;
      }

      .complaints-scope .complaints-card {
        padding: 16px;
        margin: 0 -8px;
        border-radius: 12px;
        border-left: none;
        border-right: none;
      }

      .complaints-scope .complaints-table {
        font-size: 13px;
        min-width: 600px;
      }

      .complaints-scope .complaints-table thead th {
        padding: 14px 10px;
        font-size: 12px;
      }

      .complaints-scope .complaints-table tbody td {
        padding: 14px 10px;
        font-size: 13px;
      }

      .complaints-scope .complaints-table-container {
        margin: 0 -16px;
        padding: 0 16px;
      }

      .complaints-scope .complaints-status-badge,
      .complaints-scope .complaints-priority-badge {
        font-size: 10px;
        padding: 6px 8px;
        min-width: 65px;
      }
    }

    @media (max-width: 480px) {
      .complaints-scope .complaints-table {
        min-width: 550px;
      }

      .complaints-scope .complaints-table thead th {
        padding: 12px 8px;
        font-size: 11px;
      }

      .complaints-scope .complaints-table tbody td {
        padding: 12px 8px;
        font-size: 12px;
      }

      .complaints-scope .complaints-title h5 {
        font-size: 18px;
      }

      .complaints-scope .complaints-sub {
        font-size: 12px;
      }
    }

    /* Modal styles */
    .complaints-scope .complaints-modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      backdrop-filter: blur(4px);
      padding: 20px;
    }

    .complaints-scope .complaints-modal-card {
      background: ${darkMode ? '#1e293b' : '#ffffff'};
      border-radius: 12px;
      border: 1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(2,6,23,0.1)'};
      box-shadow: ${darkMode ? '0 20px 50px rgba(0,0,0,0.5)' : '0 20px 50px rgba(2,6,23,0.1)'};
      overflow: hidden;
      width: 100%;
      max-width: 640px;
      max-height: 90vh;
      overflow-y: auto;
    }

    .complaints-scope .complaints-modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      border-bottom: 1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(2,6,23,0.1)'};
    }
    
    .complaints-scope .complaints-modal-header h4 {
      margin: 0;
      color: ${darkMode ? '#f1f5f9' : '#0b1220'};
      font-size: 18px;
      font-weight: 700;
    }

    .complaints-scope .complaints-modal-body {
      padding: 20px;
    }

    .complaints-scope .complaints-modal-footer {
      padding: 16px 20px;
      border-top: 1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(2,6,23,0.1)'};
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }

    /* Form controls for modal */
    .complaints-scope .complaints-form-control {
      background: ${darkMode ? '#1e293b' : '#ffffff'};
      border: 1px solid ${darkMode ? '#334155' : '#d1d5db'};
      color: ${darkMode ? '#e2e8f0' : '#374151'};
      border-radius: 8px;
      padding: 10px 12px;
      width: 100%;
      font-size: 14px;
    }
    
    .complaints-scope .complaints-form-control:focus {
      background: ${darkMode ? '#1e293b' : '#ffffff'};
      border-color: #3b82f6;
      color: ${darkMode ? '#e2e8f0' : '#374151'};
      box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
      outline: none;
    }
    
    .complaints-scope .complaints-form-control::placeholder {
      color: ${darkMode ? '#64748b' : '#6b7280'};
    }

    .complaints-scope .complaints-alert-warning {
      background: rgba(251, 146, 60, 0.1);
      border: 1px solid rgba(251, 146, 60, 0.3);
      color: ${darkMode ? '#fdba74' : '#92400e'};
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 16px;
    }
    
    .complaints-scope .complaints-alert-danger {
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: ${darkMode ? '#fca5a5' : '#7f1d1d'};
      border-radius: 8px;
      padding: 12px;
      margin-top: 16px;
    }
  `;

  return (
    <div className="complaints-scope">
      <style dangerouslySetInnerHTML={{ __html: complaintsCss }} />
      <div className="page-wrapper">
        <div className="page-content">
          <div className="container-fluid">
            <div className="row">
              <div className="col-12">
                <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                  <h4 className="page-title" style={{color: darkMode ? '#f1f5f9' : '#0b1220'}}>Complaints</h4>
                  <div>
                    <ol className="breadcrumb mb-0">
                      <li className="breadcrumb-item">
                        <Link to="/tenant/dashboard" style={{color: darkMode ? '#94a3b8' : '#6c757d'}}>stayway</Link>
                      </li>
                      <li className="breadcrumb-item active" style={{color: darkMode ? '#cbd5e1' : '#495057'}}>Complaints</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>

            {!isAuthenticated && (
              <div className="complaints-auth-required-container">
                <div style={{ fontSize: 40, marginBottom: 12, color: '#f59e0b' }}>
                  <FaExclamationTriangle />
                </div>
                <h4 style={{ color: darkMode ? '#fdba74' : '#92400e', marginBottom: 8 }}>Authentication Required</h4>
                <p style={{ color: darkMode ? '#cbd5e1' : '#475569', marginBottom: 18 }}>Please sign in to access your complaints</p>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                  <Link to="/login" className="complaints-btn-primary" style={{ display: 'inline-flex', alignItems: 'center' }}>
                    <FaSignInAlt style={{ marginRight: 8 }} /> Sign In
                  </Link>
                  <button className="complaints-btn-outline" onClick={fetchComplaints}>Retry</button>
                </div>
              </div>
            )}

            {isAuthenticated && (
              <div className="complaints-wrapper">
                <div className="complaints-card" role="region" aria-label="My complaints">
                  <div className="complaints-header">
                    <div className="complaints-title">
                      <h5>My Complaints</h5>
                      <div className="complaints-sub">Track status and history of complaints you raised.</div>
                    </div>

                    <div className="complaints-actions">
                      <button 
                        className="complaints-btn-primary" 
                        onClick={() => { 
                          setServerErrors(null); 
                          setShowModal(true); 
                        }}
                      >
                        <FaPlus /> Add Complaint
                      </button>
                    </div>
                  </div>

                  {loading ? (
                    <div className="complaints-loading-state">Loading complaints…</div>
                  ) : error ? (
                    <div className="complaints-empty-state">
                      <div style={{ fontSize: 28 }} className="complaints-empty-icon">⚠️</div>
                      <div style={{ fontSize: 18, fontWeight: 700 }}>{error}</div>
                      {errorDetails && (
                        <pre style={{ 
                          marginTop: 8, 
                          color: darkMode ? '#94a3b8' : '#475569', 
                          fontSize: 13,
                          background: darkMode ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.02)',
                          padding: '12px',
                          borderRadius: '8px',
                          overflow: 'auto'
                        }}>
                          {JSON.stringify(errorDetails, null, 2)}
                        </pre>
                      )}
                      <div style={{ marginTop: 12 }}>
                        <button className="complaints-btn-primary" onClick={fetchComplaints}>Retry</button>
                      </div>
                    </div>
                  ) : (
                    <div className="complaints-table-container">
                      <table className="complaints-table" role="table" aria-label="My complaints table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Title</th>
                            <th>Priority</th>
                            <th>Status</th>
                            <th>Created At</th>
                          </tr>
                        </thead>
                        <tbody>
                          {complaints.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="complaints-empty-state">
                                <div className="complaints-empty-icon">📝</div>
                                <div style={{ fontSize: 18, fontWeight: 700 }}>No complaints found</div>
                                <div style={{ color: darkMode ? '#94a3b8' : '#64748b', marginTop:6 }}>Start by adding your first complaint</div>
                              </td>
                            </tr>
                          ) : complaints.map((c) => {
                            const safeStatus = String(c.status || "Pending");
                            const statusClass = `complaints-status-${safeStatus.replace(/\s+/g, "-").replace(/[^\w-]/g, "")}`;
                            return (
                              <tr key={c.id || c._id || JSON.stringify(c).slice(0, 24)}>
                                <td>{c.id ?? c._id ?? "-"}</td>
                                <td title={c.title}>{c.title}</td>
                                <td>
                                  <span className="complaints-priority-badge">{(c.priority || 'MEDIUM').toUpperCase()}</span>
                                </td>
                                <td>
                                  <span className={`complaints-status-badge ${statusClass}`}>{safeStatus}</span>
                                </td>
                                <td style={{ 
                                  color: darkMode ? '#94a3b8' : '#475569', 
                                  fontWeight: 500 
                                }}>
                                  {formatDate(c.createdAt ?? c.created_at)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            <footer className="footer d-print-none mt-5">
              <div className="container-fluid">
                <p className="text-muted mb-0 text-end">Developed by <span className="fw-bold">Design Career Metrics</span></p>
              </div>
            </footer>

            {/* Modal */}
            {showModal && (
              <div
                className="complaints-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="complaintModalTitle"
                onMouseDown={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}
              >
                <div
                  className="complaints-modal-card"
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  <div className="complaints-modal-header">
                    <h4 id="complaintModalTitle">Add Complaint</h4>
                    <button className="complaints-btn-outline" onClick={() => setShowModal(false)}>Close</button>
                  </div>

                  <div className="complaints-modal-body">
                    {!isAuthenticated && (
                      <div className="complaints-alert-warning">
                        <strong>Authentication Required</strong>
                        <p className="mb-0">Please sign in to submit a complaint.</p>
                      </div>
                    )}

                    <div style={{ display:'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 10 }}>
                      <input
                        className="complaints-form-control"
                        placeholder="Title"
                        value={modalValues.title}
                        onChange={(e) => setModalValues((s) => ({ ...s, title: e.target.value }))}
                        disabled={!isAuthenticated}
                      />
                      <input
                        className="complaints-form-control"
                        placeholder="Reporter (optional)"
                        value={modalValues.reporter}
                        onChange={(e) => setModalValues((s) => ({ ...s, reporter: e.target.value }))}
                        disabled={!isAuthenticated}
                      />
                    </div>

                    <div style={{ display:'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 10, marginTop: 10 }}>
                      <select
                        className="complaints-form-control"
                        value={modalValues.priority}
                        onChange={(e) => setModalValues((s) => ({ ...s, priority: e.target.value }))}
                        disabled={!isAuthenticated}
                      >
                        <option>MEDIUM</option>
                        <option>LOW</option>
                        <option>HIGH</option>
                      </select>

                      <select
                        className="complaints-form-control"
                        value={modalValues.category}
                        onChange={(e) => setModalValues((s) => ({ ...s, category: e.target.value }))}
                        disabled={!isAuthenticated}
                      >
                        <option>MAINTENANCE</option>
                        <option>CLEANING</option>
                        <option>OTHER</option>
                      </select>
                    </div>

                    <div style={{ marginTop: 10 }}>
                      <textarea
                        className="complaints-form-control"
                        rows={4}
                        placeholder="Description (required)"
                        value={modalValues.description}
                        onChange={(e) => setModalValues((s) => ({ ...s, description: e.target.value }))}
                        disabled={!isAuthenticated}
                      />
                    </div>

                    {serverErrors && Array.isArray(serverErrors) && (
                      <div className="complaints-alert-danger">
                        <strong>Server validation error{serverErrors.length > 1 ? "s" : ""}:</strong>
                        <ul style={{ marginTop: 8, marginBottom: 0, paddingLeft: 20 }}>
                          {serverErrors.map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="complaints-modal-footer">
                    <button className="complaints-btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                    <button
                      className="complaints-btn-primary"
                      onClick={submitComplaint}
                      disabled={sending || !isAuthenticated}
                    >
                      {sending ? "Sending..." : "Add"}
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}