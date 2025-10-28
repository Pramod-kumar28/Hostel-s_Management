import React, { useEffect, useState, useMemo, useRef } from "react";
import axiosClient from "../Utils/axiosClient"; // your axios client that handles tokens
import { FaTrash, FaPaperPlane, FaEnvelopeOpen, FaEnvelope, FaShareAlt, FaEye } from "react-icons/fa";
import { IoMdSend } from "react-icons/io";
import { Link } from "react-router-dom";

const styleId = "notifications-styles-sidebar-offset";

export default function Notifications({
  initialNotifications = [],
  tenants: initialTenants = [],

  // optional callbacks (take precedence over api)
  onSend,
  onDelete,
  onMarkRead,
  onMarkUnread,
  onBulkDelete,
  onUnsend,

  // optional API endpoint URLs (now supports fetchNotifications & fetchTenants)
  api = {},
  apiHeaders = null,
  persistSentAsInbox = false,
}) {
  const [notifications, setNotifications] = useState(initialNotifications || []);
  const [tenants, setTenants] = useState(initialTenants || []);
  const [selected, setSelected] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [view, setView] = useState("inbox"); // 'inbox' or 'sent'
  const [showCompose, setShowCompose] = useState(false);
  const [composeTitle, setComposeTitle] = useState("");
  const [composeMessage, setComposeMessage] = useState("");
  const [composeSelected, setComposeSelected] = useState([]);

  const resizeObserverRef = useRef(null);
  const mutationObserverRef = useRef(null);

  // DEFAULT API (can be overridden via prop)
  const DEFAULT_API = {
    fetchNotifications: "/api/v1/notifications",
    fetchTenants: "/api/v1/tenants",
    send: "/api/v1/notices", // POST for sending; many backends also support GET to list notices
    delete: "/api/v1/notifications",
    markRead: "/api/v1/notifications/mark-all-read",
    markUnread: "/api/v1/notifications/mark-all-unread",
    bulkDelete: "/api/v1/notifications/delete-multiple",
    unsend: "/api/v1/notifications/unsend",
    ...api,
  };

  const getHeaders = () => {
    if (!apiHeaders) return {};
    try {
      return typeof apiHeaders === "function" ? apiHeaders() : apiHeaders;
    } catch (e) {
      console.warn("apiHeaders function threw", e);
      return {};
    }
  };

  // helper: decode user id from JWT (if present)
  const getUserIdFromToken = () => {
    try {
      const tok = localStorage.getItem("token") || localStorage.getItem("auth_token");
      if (!tok) return null;
      const parts = tok.split(".");
      if (parts.length !== 3) return null;
      const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const json = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      const payload = JSON.parse(json);
      return payload.user?.id ?? payload.user_id ?? payload.id ?? null;
    } catch (e) {
      return null;
    }
  };

  // ---------- hostel_id resolver & persister ----------
  const resolveHostelId = (fallbackTenants = []) => {
    // 1) explicit override via api prop
    if (api && (api.hostelId || api.hostel_id)) {
      const v = api.hostelId ?? api.hostel_id;
      try {
        localStorage.setItem("hostel_id", String(v));
      } catch (e) {}
      return v;
    }

    // 2) localStorage
    const ls = localStorage.getItem("hostel_id") || localStorage.getItem("hostelId");
    if (ls) return ls;

    // 3) try tenants array (maybe returned with hostel info)
    const firstTenant = (fallbackTenants && fallbackTenants.length && fallbackTenants[0]) || null;
    if (firstTenant) {
      const candidate = firstTenant.hostel_id ?? firstTenant.hostelId ?? firstTenant.hostel ?? firstTenant.hostel?.id ?? firstTenant.hostel?._id;
      if (candidate) {
        try {
          localStorage.setItem("hostel_id", String(candidate));
        } catch (e) {}
        return candidate;
      }
    }

    // 4) try to decode JWT from localStorage token (if present)
    try {
      const tok = localStorage.getItem("token") || localStorage.getItem("auth_token");
      if (tok && typeof tok === "string" && tok.split && tok.split(".").length === 3) {
        const base64 = tok.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        try {
          const payloadJson = decodeURIComponent(
            atob(base64)
              .split("")
              .map(function (c) {
                return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
              })
              .join("")
          );
          const payload = JSON.parse(payloadJson);
          const keys = ["hostel_id", "hostelId", "hostel", "organization_id", "org_id"];
          for (const k of keys) {
            if (payload[k]) {
              try {
                localStorage.setItem("hostel_id", String(payload[k]));
              } catch (e) {}
              return payload[k];
            }
          }
          if (payload.user && payload.user.hostel_id) {
            try {
              localStorage.setItem("hostel_id", String(payload.user.hostel_id));
            } catch (e) {}
            return payload.user.hostel_id;
          }
        } catch (e) {
          // ignore decode errors
        }
      }
    } catch (e) {
      // ignore
    }

    return null;
  };

  // ---------- fetch notifications & tenants (uses axiosClient) ----------
  useEffect(() => {
    let mounted = true;
    const headers = getHeaders() || {};

    // Fetch notifications (general inbox like) and notices (server-saved sent)
    const fetchNotifications = async () => {
      const epA = (api && api.fetchNotifications) || DEFAULT_API.fetchNotifications;
      const headersLocal = getHeaders() || {};

      let listA = [];
      try {
        if (epA) {
          const resA = await axiosClient.get(epA, { headers: headersLocal });
          const dataA = resA?.data;
          if (Array.isArray(dataA)) listA = dataA;
          else if (Array.isArray(dataA.notifications)) listA = dataA.notifications;
          else if (Array.isArray(dataA.data)) listA = dataA.data;
        }
      } catch (err) {
        // not fatal
        console.warn("[Notifications] fetchNotifications error:", err?.response?.status ?? err.message);
      }

      // Try to GET notices (server-saved sent messages) from the send endpoint path
      let listB = [];
      try {
        const noticesEp = ((api && api.noticesList) || DEFAULT_API.send || "/api/v1/notices").replace(/\/+$/, "");
        const resB = await axiosClient.get(noticesEp, { headers: headersLocal });
        const dataB = resB?.data;
        if (Array.isArray(dataB)) listB = dataB;
        else if (Array.isArray(dataB.notices)) listB = dataB.notices;
        else if (Array.isArray(dataB.results)) listB = dataB.results;
        else if (Array.isArray(dataB.data)) listB = dataB.data;
      } catch (err) {
        // Many servers only allow POST to /notices; so GET may 404/405 — that's fine
        // console.debug("[Notifications] notices GET not available:", err?.response?.status);
      }

      // Normalize and mark listB items as sent=true so they show under Sent
      const normalize = (arr, markSent = false) =>
        (Array.isArray(arr) ? arr : []).map((it) => {
          if (!it) return null;
          const normalized = {
            id: it.id ?? it._id ?? it.notice_id ?? it.noticeId ?? it.notice?.id ?? null,
            date: it.date ?? it.created_at ?? it.published_at ?? it.date_label ?? "Unknown",
            time: it.time ?? (it.created_at ? new Date(it.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""),
            title: it.title ?? it.subject ?? it.heading ?? "(no title)",
            message: it.message ?? it.content ?? it.body ?? it.description ?? it.notice?.message ?? "",
            read: typeof it.is_read !== "undefined" ? it.is_read : !!it.read,
            sent: markSent || !!it.sent,
            recipients: it.recipients ?? it.recipient_names ?? it.recipient_list ?? [],
            raw: it,
          };
          return normalized;
        }).filter(Boolean);

      const normalizedA = normalize(listA, false);
      const normalizedB = normalize(listB, true);

      // Merge with dedupe (prefer server "notices" (B) as authoritative for sent)
      const merged = [];
      const seen = new Set();
      const pushIfNew = (it) => {
        if (!it) return;
        const key = String(it.id ?? it.raw?.id ?? it.title + "|" + it.message);
        if (seen.has(key)) return;
        seen.add(key);
        merged.push(it);
      };

      // Put B first (sent), then A (inbox)
      normalizedB.forEach(pushIfNew);
      normalizedA.forEach(pushIfNew);

      // if nothing from server, fallback to initialNotifications
      if (merged.length) {
        if (mounted) setNotifications(merged);
      } else {
        if (initialNotifications && initialNotifications.length) setNotifications(initialNotifications);
      }
    };

    // fetch tenants for the resolved hostel_id (endpoint: /api/v1/tenants?hostel_id=1)
    const fetchTenantsForHostel = async () => {
      const epBase = (api && api.fetchTenants) || DEFAULT_API.fetchTenants;
      let hostelId = resolveHostelId();
      const headersLocal = getHeaders() || {};

      try {
        let ep = epBase;
        if (!ep) return;
        if (hostelId) {
          ep = ep.includes("?") ? `${ep}&hostel_id=${encodeURIComponent(hostelId)}` : `${ep}?hostel_id=${encodeURIComponent(hostelId)}`;
        }

        console.log("[🔍 Tenant Fetch] Requesting:", ep);
        const res = await axiosClient.get(ep, { headers: headersLocal });
        console.log("[🔍 Tenant Fetch] Status:", res?.status);
        console.log("[🔍 Tenant Fetch] Response Data:", res?.data);

        const data = res.data;
        let list = [];
        if (Array.isArray(data)) list = data;
        else if (Array.isArray(data.results)) list = data.results;
        else if (Array.isArray(data.tenants)) list = data.tenants;
        else if (Array.isArray(data.data)) list = data.data;
        else if (Array.isArray(data.items)) list = data.items;
        else if (typeof data === "object") {
          const arrKey = Object.keys(data).find((k) => Array.isArray(data[k]));
          if (arrKey) list = data[arrKey];
        }

        if (Array.isArray(list) && list.length) {
          console.log("[✅ Tenants Parsed]", list);
          setTenants(list);
          setComposeSelected(list.map((t) => t.id ?? t.user_id ?? t.userId));
          // try to persist hostel id if found in tenant payload
          if (!hostelId) {
            const first = list[0];
            const candidate = first.hostel_id ?? first.hostelId ?? first.hostel ?? first.hostel?.id ?? null;
            if (candidate) {
              try { localStorage.setItem("hostel_id", String(candidate)); } catch (e) {}
            }
          }
          return;
        } else {
          console.warn("[⚠️ No tenants found or empty list]", data);
          setTenants([]);
        }
      } catch (err) {
        console.error("[❌ Tenant Fetch Error]", err.response?.status, err.response?.data || err.message);
        setTenants([]);
      }
    };

    // initial population from props
    if (initialNotifications && initialNotifications.length) setNotifications(initialNotifications);
    if (initialTenants && initialTenants.length) {
      setTenants(initialTenants);
      setComposeSelected(initialTenants.map((t) => t.id ?? t.user_id ?? t.userId));
    }

    // run both (notifications optional)
    fetchNotifications();
    fetchTenantsForHostel();

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api.fetchNotifications, api.fetchTenants, apiHeaders]);

  // keep composeSelected in sync with tenants
  useEffect(() => {
    setComposeSelected(tenants.map((t) => t.id ?? t.user_id ?? t.userId));
  }, [tenants]);

  // keep selected ids valid when notifications change
  useEffect(() => {
    setSelected((prev) => prev.filter((id) => notifications.some((n) => n.id === id)));
  }, [notifications]);

  // group lists
  const inboxList = useMemo(() => notifications.filter((n) => !n.sent), [notifications]);
  const sentList = useMemo(() => notifications.filter((n) => n.sent), [notifications]);

  const currentList = view === "sent" ? sentList : inboxList;
  const groupedNotifications = currentList.reduce((acc, n) => {
  // clean ISO timestamp or other format to show only date part
  const rawDate = n.date ?? "";
  let cleanDate = rawDate;

  if (rawDate.includes("T")) {
    cleanDate = rawDate.split("T")[0]; // takes only YYYY-MM-DD
  } else if (rawDate.includes(" ")) {
    cleanDate = rawDate.split(" ")[0]; // handles "2025-10-24 04:49"
  }

  const key = cleanDate || "Unknown";
  acc[key] = acc[key] ? [...acc[key], n] : [n];
  return acc;
}, {});


  // selection handlers
  const toggleSelect = (id) => setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const toggleSelectAll = () => {
    const visibleIds = currentList.map((n) => n.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));
    if (allSelected) setSelected((prev) => prev.filter((id) => !visibleIds.includes(id)));
    else setSelected((prev) => Array.from(new Set([...prev, ...visibleIds])));
  };

  // UTILS: call callback if present otherwise call axiosClient to api[urlKey]
  const callOrAxios = async (callback, urlKey, payload) => {
    if (typeof callback === "function") return await callback(payload);
    const url = (api && api[urlKey]) || DEFAULT_API[urlKey];
    if (!url) return null;
    const headers = getHeaders();
    const config = headers ? { headers } : {};
    const res = await axiosClient.post(url, payload, config);
    return res.data;
  };

  // action handlers with optimistic update + rollback
  const deleteSelected = async () => {
    if (!selected.length) return;
    const ids = [...selected];
    const previous = notifications;
    setNotifications((prev) => prev.filter((n) => !ids.includes(n.id)));
    setSelected([]);
    try {
      await callOrAxios(onBulkDelete, "bulkDelete", { ids });
    } catch (err) {
      setNotifications(previous);
      alert("Failed to delete selected items. Please try again.");
    }
  };

  const markAsRead = async () => {
    if (!selected.length) return;
    const ids = [...selected];
    const previous = notifications;
    setNotifications((prev) => prev.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n)));
    try {
      await callOrAxios(onMarkRead, "markRead", { ids });
    } catch (err) {
      setNotifications(previous);
      alert("Failed to mark as read. Please try again.");
    }
  };

  const markAsUnread = async () => {
    if (!selected.length) return;
    const ids = [...selected];
    const previous = notifications;
    setNotifications((prev) => prev.map((n) => (ids.includes(n.id) ? { ...n, read: false } : n)));
    try {
      await callOrAxios(onMarkUnread, "markUnread", { ids });
    } catch (err) {
      setNotifications(previous);
      alert("Failed to mark as unread. Please try again.");
    }
  };

  const deleteNotification = async (id) => {
    const previous = notifications;
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    setSelected((prev) => prev.filter((x) => x !== id));
    try {
      await callOrAxios(onDelete, "delete", { id });
    } catch (err) {
      setNotifications(previous);
      alert("Failed to delete the notification. Please try again.");
    }
  };

  const toggleExpand = (id) => setExpandedId((cur) => (cur === id ? null : id));

  // compose recipient handlers
  const toggleComposeRecipient = (tenantId) => setComposeSelected((prev) => (prev.includes(tenantId) ? prev.filter((x) => x !== tenantId) : [...prev, tenantId]));
  const toggleComposeSelectAll = () => setComposeSelected((prev) => (prev.length === tenants.length ? [] : tenants.map((t) => t.id ?? t.user_id ?? t.userId)));

  const unSend = async (id) => {
    const previous = notifications;
    setNotifications((prev) => prev.map((item) => (item.id === id ? { ...item, sent: false } : item)));
    try {
      await callOrAxios(onUnsend, "unsend", { id });
    } catch (err) {
      setNotifications(previous);
      alert("Failed to unsend. Please try again.");
    }
  };

  // send from compose
  const sendFromCompose = async () => {
    // simple validation
    if (!composeTitle.trim() || !composeMessage.trim()) {
      alert("Please enter title and message before sending.");
      return;
    }
    if (!composeSelected.length) {
      alert("Please select recipients.");
      return;
    }

    // ensure hostel_id present
    const resolvedHostelId = resolveHostelId(tenants);
    if (!resolvedHostelId) {
      alert('hostel_id is required by the server. Set localStorage.hostel_id or provide api.hostelId');
      return;
    }
    try { localStorage.setItem("hostel_id", String(resolvedHostelId)); } catch (e) {}

    // human readable labels for optimistic UI
    const now = new Date();
    const dateLabelLocal = now.toLocaleDateString() === new Date().toLocaleDateString() ? "Today" : now.toLocaleDateString();
    const timeLabelLocal = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    // recipient objects from selected IDs (tenant record may have user_id)
    const recipientObjs = composeSelected.map((id) => tenants.find((t) => String(t.id) === String(id) || String(t.user_id) === String(id) || String(t.userId) === String(id))).filter(Boolean);

    // human-read recipients for UI
    const recipients = recipientObjs.map((t) => {
      const name = t.full_name ?? t.fullName ?? t.name ?? t.fullName ?? "";
      const room = t.RoomNo ?? t.roomNo ?? t.room_no ?? t.room_no ?? t.room ?? t.bed ?? "";
      return `${name}${room ? ` - ${room}` : ""}`;
    });

    // prefer sending user ids to backend if available (tenant.user_id)
    const recipientUserIds = recipientObjs
      .map((t) => (typeof t.user_id !== "undefined" && t.user_id !== null ? t.user_id : t.id))
      .map((id) => (typeof id === "string" ? (isNaN(Number(id)) ? id : Number(id)) : id));

    // create optimistic sent item so UI shows immediately under Sent
    const optimisticId = `sent-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const sentItem = {
      id: optimisticId,
      date: dateLabelLocal,
      sender: "Admin",
      time: timeLabelLocal,
      title: composeTitle,
      message: composeMessage,
      avatar: "assets/images/users/image.png",
      read: true,
      sent: true,
      recipients,
      recipientIds: recipientUserIds,
    };

    // optimistic update (put sent item at top)
    const previous = notifications;
    setNotifications((prev) => [sentItem, ...prev]);

    // build payload - include multiple commonly used keys to maximize chance server accepts it
    const payload = {
      title: composeTitle,
      content: composeMessage, // many backends expect content
      body: composeMessage, // some expect body
      message: composeMessage, // fallback
      hostel_id: Number(resolvedHostelId),
      recipient_ids: recipientUserIds, // common key
      recipient_user_ids: recipientUserIds,
      created_by: getUserIdFromToken(),
    };

    console.log("Notification payload →", payload);

    try {
      const result = await callOrAxios(onSend, "send", payload);
      console.log("[Send result]", result);

      // Server returned authoritative object (id or _id) -> merge/replace optimistic item
      if (result && (result.id || result._id)) {
        const serverId = result.id ?? result._id;
        // Normalize response to match display fields, fallback to fields we already have
        const normalizedServer = {
          id: serverId,
          date: result.date ?? result.created_at ?? dateLabelLocal,
          time: result.time ?? result.created_at ? new Date(result.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : timeLabelLocal,
          title: result.title ?? payload.title,
          message: result.message ?? result.content ?? result.body ?? payload.message,
          read: typeof result.is_read !== "undefined" ? result.is_read : true,
          sent: true,
          recipients: result.recipients ?? recipients,
          raw: result,
        };
        setNotifications((prev) => prev.map((it) => (it.id === optimisticId ? { ...it, ...normalizedServer, id: serverId } : it)));
      } else if (result && Array.isArray(result)) {
        // some APIs return a list after POST - try to merge the new item if present
        // fallback: do nothing special, the GET on mount will pick up server-stored notices
        console.warn("[Send] server returned array - not merging automatically", result);
      } else {
        // server didn't return created object; rely on server-side GET to later populate.
        console.warn("[Send] server didn't return created object, optimistic UI remains until next refresh/fetch.");
      }
    } catch (err) {
      // rollback optimistic update
      setNotifications(previous);

      // log and show details to debug payload mismatch (422)
      if (err?.response) {
        console.error("❌ Failed to send notification:", err.response.status, err.response.data);
      } else {
        console.error("❌ Failed to send notification:", err);
      }

      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.response?.data ||
        err?.message ||
        "Failed to send";
      alert(`❌ Failed to send notification: ${JSON.stringify(msg)}`);
      return;
    }

    // reset compose form & show Sent view
    setComposeTitle("");
    setComposeMessage("");
    setComposeSelected(tenants.map((t) => t.id ?? t.user_id ?? t.userId));
    setShowCompose(false);
    setView("sent");
  };

  const renderRecipients = (recipients = []) => {
    if (!recipients || !recipients.length) return null;
    const maxShow = 3;
    const first = recipients.slice(0, maxShow);
    const more = recipients.length - first.length;
    return (
      <div style={{ marginTop: 6, fontSize: 13, color: "var(--muted)" }}>
        <strong style={{ color: "var(--text)" }}>Recipients:</strong> {first.join(", ")}
        {more > 0 ? ` + ${more} more` : ""}
      </div>
    );
  };

  // close compose on Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setShowCompose(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const selectedCount = selected.length;

  // ---------- inline CSS injection (kept) ----------
  useEffect(() => {
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.innerHTML = `
/* Box-sizing + safe overflow guard */
html, body, #root {
  box-sizing: border-box;
  width: 100%;
  min-height: 100%;
  margin: 0;
  padding: 0;
  overflow-x: hidden;
}

/* Theme variables */
:root{
  --sidebar-width: 0px; /* raw measured width (kept for reference) */
  --sidebar-offset: 0px; /* visual offset used by page wrapper (adjusted) */
  --topbar-height: 0px;
  --bg: #f6f9ff;
  --card: #ffffff;
  --muted: #6b7280;
  --accent: #3b82f6;
  --accent-2: #06b6d4;
  --radius: 12px;
  --shadow-sm: 0 8px 28px rgba(2,6,23,0.06);
  --shadow-md: 0 16px 44px rgba(2,6,23,0.08);
  --text: #0b1220;
  font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif;
}
  .sidebar a:focus,
.vertical-menu a:focus,
.navbar-nav .nav-link:focus {
  outline: none !important;
  box-shadow: none !important;
}


:root[data-bs-theme="dark"] {
  --bg: #081223;
  --card: #0f1724;
  --muted: #94a3b8;
  --accent: #60a5fa;
  --accent-2: #06b6d4;
  --shadow-sm: 0 8px 28px rgba(2,6,23,0.6);
  --shadow-md: 0 16px 44px rgba(2,6,23,0.65);
  --text: #e6eef8;
}

/* Page wrapper uses --sidebar-offset (adjusted) rather than raw 100vw math */
.page-wrapper {
  position: relative;
  z-index: 100;
  width: auto;
  margin-left: var(--sidebar-offset);
  min-height: calc(0vh - var(--topbar-height));
  padding-top: calc(var(--topbar-height));
  background: var(--bg);
  box-sizing: border-box;
  padding-left: 20px;
  padding-right: 20px;
  color: var(--text);
}

.page-content.container-fluid { width: 100%; max-width: none; margin: 0; padding: 0; }
.page-title { font-size: 20px; font-weight:700; margin:0 0 12px 0; color: var(--text); }

/* Card */
.card { background: var(--card); border-radius: var(--radius); box-shadow: var(--shadow-sm); border: none; overflow: hidden; transition: transform .14s ease, box-shadow .14s ease; }
.card:hover { transform: translateY(-6px); box-shadow: var(--shadow-md); }
.card.p-3 { padding: 14px; }

/* Controls */
.controls { display:flex; gap:12px; align-items:center; justify-content:space-between; flex-wrap:wrap; }
.controls .left, .controls .right { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }

/* Buttons */
.btn { border-radius: 10px; padding: 8px 12px; font-weight:600; display:inline-flex; align-items:center; gap:8px; cursor:pointer; }
.btn-primary { background: linear-gradient(90deg,var(--accent), var(--accent-2)); color:#fff; border:none; }
.btn-success { background: #10b981; color:#fff; border:none; }
.btn-warning { background: #f59e0b; color:#111827; border:none; }
.btn-danger { background: #ef4444; color:#fff; border:none; }
.btn-outline-danger { background: transparent; border:1px solid rgba(239,68,68,0.12); color:var(--accent); }
.btn-sm { padding:6px 9px; font-size:.9rem; }

/* Icon/text toggles inside buttons:
   - .btn-icon now visible in full view (so icons show always)
   - .btn-text visible in full view; hidden on mobile
*/
.btn-icon { display: inline-block; line-height: 1; font-size: 16px; }
.btn-text { display: inline; }

/* Checkbox */
.form-check-input { width:18px; height:18px; accent-color: var(--accent); }

/* Notification layout */
.card .card-body { padding:12px 14px; }
.notification-row { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; }
.notification-left { display:flex; gap:12px; align-items:flex-start; max-width: calc(100% - 220px); }
.notification-left h6 { margin:0; font-size:15px; color: var(--text); }
.notification-left p { margin:6px 0 0; color:var(--muted); line-height:1.35; word-break:break-word; white-space:pre-wrap; }
.notification-actions { display:flex; gap:8px; align-items:center; color: var(--text); }

.floating-compose { display: none; } /* hidden by default; shown on small screens */
.top-compose { display: inline-flex; } /* shown by default */

/* ensure mobile action bar is hidden by default (only show via media query) */
.mobile-action-bar { display: none; }

/* statuses */
.text-muted { color: var(--muted) !important; }
.fw-bold { font-weight:700; }
.text-dark { color:var(--text); }

.small-time { font-size:12px; color:var(--muted); margin-left:8px; }

.alert-info { background: #eef2ff; color: #0b1220; padding: 12px; border-radius: 8px; }
:root[data-bs-theme="dark"] .alert-info { background: rgba(255,255,255,0.03); color: var(--text); border: 1px solid rgba(255,255,255,0.03); }

.view-toggle { display:flex; gap:8px; align-items:center; }
.view-toggle .active { background: linear-gradient(90deg,var(--accent), var(--accent-2)); color:#fff; padding:6px 10px; border-radius:999px; font-weight:700; }

.footer { margin-top: 28px; }

/* ========== MOBILE / SMALL SCREEN ADJUSTMENTS ========== */
/* Keep icons visible in full view; hide text on mobile and keep the controls in a single row */
@media (max-width: 1330px) {
  .page-wrapper { padding-left: 12px; padding-right: 12px; padding-top: calc(var(--topbar-height) + 12px); width: auto; margin-left: 0; }
  .notification-left { max-width: 100%; }

  /* Force controls to be a single scrollable row */
  .controls {
    flex-direction: row;
    align-items: center;
    gap: 10px;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    padding-bottom: 6px;
    scrollbar-width: thin;
  }
  .controls .left, .controls .right {
    flex-wrap: nowrap;
    gap: 8px;
    align-items: center;
  }
  .controls .left > * { min-height: 38px; white-space: nowrap; }

  /* DECREASED MOBILE BUTTON SIZE */
  .btn, .btn-sm {
    padding: 8px 10px;
    font-size: 14px;
    border-radius: 10px;
  }

  /* per-row action buttons slightly smaller */
  .notification-actions .btn {
    padding: 8px 10px;
    font-size: 13px;
  }

  /* ensure checkbox is still usable */
  .form-check-input { width:20px; height:20px; }

  /* Slightly increase card padding to prevent mis-taps */
  .card .card-body { padding: 12px; }

  /* Hide text on mobile leaving only icons */
  .btn-text { display: none; }
  .btn-icon { margin-right: 0; } /* tighten spacing when only icon shows */

  /* Responsive compose control visibility */
  .floating-compose { display: flex !important; }  /* show floating on small screens */
  .top-compose { display: none !important; }       /* hide the top compose on small screens */
}

/* action bar (bottom) */
@media (max-width: 720px) {
  .mobile-action-bar {
    display: flex;
    position: fixed;
    z-index: 9999;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(90deg, rgba(255,255,255,0.98), rgba(250,250,250,0.98));
    box-shadow: 0 -6px 30px rgba(2,6,23,0.06);
    gap: 8px;
    padding: 8px;
    justify-content: space-around;
    align-items: center;
    padding-bottom: env(safe-area-inset-bottom, 10px);
  }
  .mobile-action-bar .btn {
    flex: 1 1 0;
    margin: 0 6px;
    padding: 10px 8px;
    font-size: 14px;
    border-radius: 8px;
  }
  .card:hover { transform: none; box-shadow: var(--shadow-sm); }
}

/* very small / cramped phones */
@media (max-width: 420px) {
  .btn, .btn-sm {
    padding: 7px 8px;
    font-size: 13px;
  }
  .notification-actions .btn { min-width: 38px; padding: 8px; font-size: 13px; }
  .mobile-action-bar .btn { padding: 9px 6px; font-size: 13px; }
}

/* focus styles */
button:focus, a:focus, input:focus { outline: 3px solid rgba(59,130,246,0.12); outline-offset: 2px; border-radius: 8px; }

@keyframes floatIn { from { transform: translateY(6px); opacity:0 } to { transform: translateY(0); opacity:1 } }
.card { animation: floatIn .22s ease both; }
`;
      document.head.appendChild(style);
    }
    return () => {
      const el = document.getElementById(styleId);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    };
  }, []);

  // Measure sidebar & topbar and set CSS vars.
  useEffect(() => {
    const sidebarSelectors = [".startbar", "#sidebar", ".sidebar", ".vertical-menu", ".app-sidebar", ".main-sidebar", ".left-menu"];
    const topbarSelectors = ["#topbar-custom", "header", ".topbar", ".navbar", ".app-topbar", ".header-wrap"];

    const findOne = (list) => {
      for (const s of list) {
        const el = document.querySelector(s);
        if (el) return el;
      }
      return null;
    };

    let sidebarEl = findOne(sidebarSelectors);
    let topbarEl = findOne(topbarSelectors);

    const ADJUST = 12;
    const applyVars = (rawSidebarWidth = 0, topbarHeight = 0) => {
      document.documentElement.style.setProperty("--sidebar-width", `${Math.round(rawSidebarWidth)}px`);
      const offset = Math.max(Math.round(rawSidebarWidth) - ADJUST, 0);
      document.documentElement.style.setProperty("--sidebar-offset", ` ${offset}px`);
      document.documentElement.style.setProperty("--topbar-height", `${Math.round(topbarHeight)}px`);
    };

    const measure = () => {
      if (!sidebarEl) sidebarEl = findOne(sidebarSelectors);
      if (!topbarEl) topbarEl = findOne(topbarSelectors);
      const sw = sidebarEl ? sidebarEl.getBoundingClientRect().width : 0;
      const th = topbarEl ? topbarEl.getBoundingClientRect().height : 0;
      applyVars(sw, th);
    };

    measure();

    const onResize = () => measure();
    window.addEventListener("resize", onResize);

    const onTransition = (e) => {
      if (["width", "transform", "left", "margin-left"].includes(e.propertyName)) measure();
    };
    if (sidebarEl) sidebarEl.addEventListener("transitionend", onTransition);

    if (window.ResizeObserver) {
      resizeObserverRef.current = new ResizeObserver(measure);
      if (sidebarEl) resizeObserverRef.current.observe(sidebarEl);
      if (topbarEl) resizeObserverRef.current.observe(topbarEl);
    } else {
      const poll = setInterval(measure, 700);
      resizeObserverRef.current = { disconnect: () => clearInterval(poll) };
    }

    mutationObserverRef.current = new MutationObserver(() => {
      const newSidebar = findOne(sidebarSelectors);
      const newTopbar = findOne(topbarSelectors);
      if (newSidebar && newSidebar !== sidebarEl) {
        if (resizeObserverRef.current && resizeObserverRef.current.observe) resizeObserverRef.current.observe(newSidebar);
        sidebarEl = newSidebar;
        newSidebar.addEventListener("transitionend", onTransition);
      }
      if (newTopbar && newTopbar !== topbarEl) {
        if (resizeObserverRef.current && resizeObserverRef.current.observe) resizeObserverRef.current.observe(newTopbar);
        topbarEl = newTopbar;
      }
      measure();
    });
    mutationObserverRef.current.observe(document.documentElement || document.body, { childList: true, subtree: true, attributes: true });

    return () => {
      window.removeEventListener("resize", onResize);
      if (sidebarEl) sidebarEl.removeEventListener("transitionend", onTransition);
      if (mutationObserverRef.current) mutationObserverRef.current.disconnect();
      if (resizeObserverRef.current && resizeObserverRef.current.disconnect) resizeObserverRef.current.disconnect();
    };
  }, []);

  // ---------- UI ----------
  return (
    <div className="page-wrapper" role="main" aria-label="Notifications area">
      <div className="page-content container-fluid">
        <div className="row">
          <div className="col-sm-12">
            <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
              <h4 className="page-title">Notifications</h4>
              <div>
                <ol className="breadcrumb mb-0">
                  <li className="breadcrumb-item"><Link to="/admin/dashboard">stayway</Link></li>
                  <li className="breadcrumb-item active">Notifications</li>
                </ol>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-3 mb-3">
          <div className="controls" role="toolbar" aria-label="Notification controls">
            <div className="left" style={{ alignItems: "center" }}>
              <div className="view-toggle" role="tablist" aria-label="Views">
                <button type="button" aria-pressed={view === "inbox"} className={view === "inbox" ? "active btn" : "btn"} onClick={() => setView("inbox")}>
                  <span className="btn-icon"><FaEnvelopeOpen /></span>
                  <span className="btn-text">Inbox</span>
                </button>
                <button type="button" aria-pressed={view === "sent"} className={view === "sent" ? "active btn" : "btn"} onClick={() => setView("sent")}>
                  <span className="btn-icon"><IoMdSend /></span>
                  <span className="btn-text">Sent ({sentList.length})</span>
                </button>
              </div>

              <div style={{ marginLeft: 12, display: "flex", gap: 8 }}>
                <button className="btn btn-outline-success btn-sm" onClick={markAsRead} disabled={selected.length === 0}>
                  <span className="btn-icon"><FaEnvelopeOpen /></span>
                  <span className="btn-text">Mark as Read</span>
                </button>
                <button className="btn btn-outline-warning btn-sm" onClick={markAsUnread} disabled={selected.length === 0}>
                  <span className="btn-icon"><FaEnvelope /></span>
                  <span className="btn-text">Mark as Unread</span>
                </button>
                <button className="btn btn-outline-danger btn-sm" onClick={deleteSelected} disabled={selected.length === 0}>
                  <span className="btn-icon"><FaTrash /></span>
                  <span className="btn-text">Delete Selected</span>
                </button>
              </div>
            </div>

            <div className="right">
              <button className="btn btn-primary btn-sm top-compose" onClick={() => setShowCompose(true)}>
                <span className="btn-icon"><FaPaperPlane /></span>
                <span className="btn-text">Compose</span>
              </button>
            </div>
          </div>
        </div>

        {/* Select visible */}
        <div className="d-flex align-items-center gap-3 mb-2">
          <div className="d-flex align-items-center">
            <input type="checkbox" checked={currentList.length > 0 && currentList.every((n) => selected.includes(n.id))} onChange={toggleSelectAll} className="form-check-input me-2" aria-label="Select visible" />
            <span>Select Visible</span>
          </div>
          <div style={{ marginLeft: "auto", color: "var(--muted)" }}>
            Showing <strong>{view === "sent" ? "Sent" : "Inbox"}</strong> — {currentList.length} message{currentList.length !== 1 ? "s" : ""}
          </div>
        </div>

        {/* grouped messages */}
        {Object.keys(groupedNotifications).length === 0 && <div className="alert-info mt-3">No {view === "sent" ? "sent" : "inbox"} notifications available</div>}

        {Object.keys(groupedNotifications).map((date) => (
          <div key={date}>
            <p className="mt-3 mb-2">{date}</p>
            {groupedNotifications[date].map((n) => (
              <div className="card mb-2" key={n.id || Math.random()}>
                <div className="card-body">
                  <div className="notification-row">
                    <div className="notification-left">
                      <input type="checkbox" checked={selected.includes(n.id)} onChange={() => toggleSelect(n.id)} className="form-check-input me-2 mt-2" />
                      <div>
                        <h6 className={`${n.read ? "text-muted" : "fw-bold text-dark"}`}>
                          {n.title}
                          <small className="small-time"> {n.time}</small>
                          {n.sent && <span style={{ marginLeft: 10, fontSize: 12, color: "var(--accent)", fontWeight: 700 }}> ● Sent</span>}
                        </h6>
                        <p className="mb-0 text-muted">{expandedId === n.id ? n.message : (n.message && n.message.length > 120 ? n.message.slice(0, 120) + "..." : n.message)}</p>

                        {view === "sent" && n.recipients && n.recipients.length > 0 && renderRecipients(n.recipients)}
                      </div>
                    </div>

                    <div className="notification-actions">
                      <button className="btn btn-primary btn-sm" onClick={() => toggleExpand(n.id)}>
                        <span className="btn-icon"><FaEye /></span>
                        <span className="btn-text">{expandedId === n.id ? "Hide" : "View"}</span>
                      </button>

                      {view === "sent" ? (
                        <button className="btn btn-outline-danger btn-sm" onClick={() => unSend(n.id)}>
                          <span className="btn-icon"><FaShareAlt /></span>
                          <span className="btn-text">Unsend</span>
                        </button>
                      ) : (
                        <button className="btn btn-outline-danger btn-sm" onClick={() => deleteNotification(n.id)}>
                          <span className="btn-icon"><FaTrash /></span>
                          <span className="btn-text">Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}

        <footer className="footer d-print-none mt-5">
          <div className="container-fluid">
            <p className="text-muted mb-0 text-end">
              Developed by <span className="fw-bold">Design Career Metrics</span>
            </p>
          </div>
        </footer>
      </div>

      {/* Compose Modal */}
      {showCompose && (
        <div className="modal fade show" style={{ display: "block", background: "rgba(0,0,0,0.4)", zIndex: 7000 }} tabIndex="-1" role="dialog" aria-modal="true">
          <div className="modal-dialog modal-lg" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Send Notification to Tenants</h5>
                <button type="button" className="btn-close" onClick={() => setShowCompose(false)} />
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Title</label>
                  <input type="text" className="form-control" value={composeTitle} onChange={(e) => setComposeTitle(e.target.value)} placeholder="Enter notification title" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Message</label>
                  <textarea className="form-control" rows="4" value={composeMessage} onChange={(e) => setComposeMessage(e.target.value)} placeholder="Write your message..." />
                </div>

                <div className="mb-3">
                  <label className="form-label me-2">Recipients:</label>
                  <div className="d-flex align-items-center mb-2">
                    <input type="checkbox" className="form-check-input me-2" checked={composeSelected.length === tenants.length && tenants.length > 0} onChange={toggleComposeSelectAll} />
                    <span>Select All</span>
                  </div>

                  <div style={{ maxHeight: "240px", overflowY: "auto", border: "1px solid #eee", padding: "8px", borderRadius: 6 }}>
                    {tenants.length === 0 && <div className="text-muted">No tenants available</div>}
                    {tenants.map((t) => {
                      const idVal = t.id ?? t.user_id ?? t.userId;
                      const name = t.full_name ?? t.fullName ?? t.name ?? t.username ?? "Unknown";
                      const room = t.RoomNo ?? t.roomNo ?? t.room_no ?? t.room ?? t.bed ?? "";
                      return (
                        <div className="form-check d-flex align-items-start mb-2" key={String(idVal)}>
                          <input className="form-check-input me-2" type="checkbox" checked={composeSelected.includes(idVal)} onChange={() => toggleComposeRecipient(idVal)} id={`tenant-${idVal}`} />
                          <label className="form-check-label" htmlFor={`tenant-${idVal}`}>
                            <div style={{ fontWeight: 700 }}>{name}</div>
                            <div style={{ fontSize: 13, color: "var(--muted)" }}>{room ? `Room ${room}` : ""}</div>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowCompose(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={sendFromCompose} disabled={!composeTitle.trim() || !composeMessage.trim() || composeSelected.length === 0}>
                  <FaPaperPlane className="me-1" /> Send to {composeSelected.length} recipient{composeSelected.length !== 1 ? "s" : ""}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Compose Button (bottom right) */}
      <button
        className="btn btn-primary floating-compose"
        style={{
          position: "fixed",
          bottom: "30px",
          right: "20px",
          borderRadius: "50%",
          width: "56px",
          height: "56px",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 6px 18px rgba(0,0,0,0.25)",
          zIndex: 8000,
        }}
        onClick={() => setShowCompose(true)}
        aria-label="Compose Notification"
      >
        <FaPaperPlane />
      </button>
    </div>
  );
}