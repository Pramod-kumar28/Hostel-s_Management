// src/components/Tenants.jsx
import React, { useMemo, useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { 
  FaUsers, 
  FaUserAlt, 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaBuilding 
} from "react-icons/fa";
import axiosClient from "../Utils/axiosClient";

// Dummy fallback data
const FALLBACK_TENANTS = {
  1: [
    {
      id: 101,
      number: "101",
      type: "AC",
      sharing: "Single",
      students: [
        {
          id: 1,
          name: "John Doe",
          phone: "9876543210",
          bed: "A",
          status: "Active",
          joinDate: "2025-01-15",
          feeDue: "500",
        },
      ],
    },
    {
      id: 102,
      number: "102",
      type: "Non-AC",
      sharing: "Double",
      students: [],
    },
  ],
  2: [
    {
      id: 201,
      number: "201",
      type: "AC",
      sharing: "Triple",
      students: [
        {
          id: 2,
          name: "Alice Smith",
          phone: "9123456780",
          bed: "B",
          status: "Inactive",
          joinDate: "2025-02-01",
          feeDue: "0",
        },
      ],
    },
    {
      id: 202,
      number: "202",
      type: "Non-AC",
      sharing: "Double",
      students: [],
    },
  ],
};

const Tenants = () => {
  const [tenantsData, setTenantsData] = useState({});
  const [currentFloor, setCurrentFloor] = useState(1);
  const [loading, setLoading] = useState(true);

  const [showTenantModal, setShowTenantModal] = useState(false);
  const [editingTenant, setEditingTenant] = useState(null);
  const [targetRoomId, setTargetRoomId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    bed: "",
    status: "Active",
    joinDate: "",
    feeDue: "",
  });

  const [bedsData, setBedsData] = useState({});
  const [showBedModal, setShowBedModal] = useState(false);
  const [bedForm, setBedForm] = useState({ name: "" });
  const [targetRoomForBed, setTargetRoomForBed] = useState(null);

  const tableRef = useRef(null);

  // Fetch tenants (or fallback)
  const fetchTenants = async () => {
    setLoading(true);
    try {
      const resp = await axiosClient.get("/api/v1/tenants");
      const data = resp.data || FALLBACK_TENANTS;
      setTenantsData(data);
    } catch (err) {
      console.warn("Failed to fetch tenants, using fallback.", err);
      setTenantsData(FALLBACK_TENANTS);
    } finally {
      setLoading(false);
    }
  };

  const fetchBeds = async () => {
    try {
      const resp = await axiosClient.get("/api/v1/beds");
      setBedsData(resp.data || {});
    } catch (err) {
      console.warn("Failed to fetch beds:", err);
      setBedsData({});
    }
  };

  useEffect(() => {
    fetchTenants();
    fetchBeds();
  }, []);

  const floorNumbers = useMemo(
    () => Object.keys(tenantsData).map(Number).sort((a, b) => a - b),
    [tenantsData]
  );

  const floorRooms = useMemo(
    () => Array.isArray(tenantsData[currentFloor]) ? tenantsData[currentFloor] : [],
    [tenantsData, currentFloor]
  );

  const floorStats = useMemo(() => {
    const rooms = floorRooms;
    const totalStudents = rooms.reduce((sum, r) => sum + (r?.students?.length || 0), 0);
    const active = rooms.reduce(
      (sum, r) => sum + (r?.students?.filter((s) => s.status === "Active")?.length || 0),
      0
    );
    const inactive = rooms.reduce(
      (sum, r) => sum + (r?.students?.filter((s) => s.status === "Inactive")?.length || 0),
      0
    );
    const totalRooms = rooms.length;
    const nominalCapacity = rooms.reduce((sum, r) => {
      const map = { Single: 1, Double: 2, Triple: 3, Quad: 4 };
      return sum + (r ? map[r.sharing] || 1 : 0);
    }, 0) || 1;

    const occupancyRate = Math.round((totalStudents / nominalCapacity) * 100);

    return { totalStudents, active, inactive, totalRooms, occupancyRate };
  }, [floorRooms]);

  const occupancyColor = (rate) => {
    if (rate >= 80) return "bg-danger";
    if (rate >= 50) return "bg-warning";
    return "bg-success";
  };

  // Modal handlers
  const openAddTenant = (roomId) => {
    setEditingTenant(null);
    setTargetRoomId(roomId);
    setFormData({ name: "", phone: "", bed: "", status: "Active", joinDate: "", feeDue: "" });
    setShowTenantModal(true);
  };
  const openEditTenant = (roomId, tenant) => {
    setEditingTenant({ roomId, tenantId: tenant.id });
    setTargetRoomId(roomId);
    setFormData({
      name: tenant.name || "",
      phone: tenant.phone || "",
      bed: tenant.bed || "",
      status: tenant.status || "Active",
      joinDate: tenant.joinDate || "",
      feeDue: tenant.feeDue?.toString() || "",
    });
    setShowTenantModal(true);
  };
  const handleTenantChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const saveTenant = (e) => {
    e.preventDefault();
    alert("Tenant saved! (mock data)");
    setShowTenantModal(false);
  };
  const deleteTenant = (roomId, tenantId) => {
    alert(`Tenant deleted! (roomId: ${roomId}, tenantId: ${tenantId})`);
  };
  const moveTenant = (fromRoomId, tenant, toRoomId) => {
    alert(`Tenant moved from Room ${fromRoomId} to Room ${toRoomId}`);
  };

  const scrollToTable = () => {
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Beds modal handlers
  const openAddBed = (roomId) => {
    setTargetRoomForBed(roomId);
    setBedForm({ name: "" });
    setShowBedModal(true);
  };
  const handleBedChange = (e) => {
    setBedForm({ ...bedForm, [e.target.name]: e.target.value });
  };
  const saveBed = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post("/api/v1/bedsadd", { ...bedForm, roomId: targetRoomForBed });
      fetchBeds();
      setShowBedModal(false);
    } catch (err) {
      console.error("Failed to save bed:", err);
      alert("Failed to save bed");
    }
  };

  // FloorCard Component
  const FloorCard = ({ floorNumber }) => {
  const rooms = Array.isArray(tenantsData[floorNumber]) ? tenantsData[floorNumber] : [];
const totalRooms = rooms.length;
const totalStudents = rooms.reduce((sum, r) => sum + (r?.students?.length || 0), 0);

    const nominalCapacity = rooms.reduce((sum, r) => {
      const map = { Single: 1, Double: 2, Triple: 3, Quad: 4 };
      return sum + (r ? map[r.sharing] || 1 : 0);
    }, 0) || 1;
    const occupancyRate = Math.round((totalStudents / nominalCapacity) * 100);

    // Collect all bed names for this floor
    const bedList = rooms.flatMap((r) => (bedsData[r.id] || []).map((b) => b.name));

    return (
      <div className="col-12 col-sm-6 col-lg-4">
        <div
          className="card h-100 shadow-sm hover-shadow cursor-pointer"
          onClick={() => setCurrentFloor(floorNumber)}
        >
          <div className="card-header d-flex justify-content-between align-items-center">
            <h6 className="mb-0 d-flex align-items-center">
              <FaBuilding className="me-2" size={18} color="#0d6efd" /> Floor {floorNumber}
            </h6>
            <span className="badge bg-light text-dark fw-semibold">{occupancyRate}% Filled</span>
          </div>
          <div className="card-body">
            <div className="d-flex justify-content-between small mb-2">
              <span className="text-muted">Rooms</span>
              <span className="fw-semibold">{totalRooms}</span>
            </div>
            
            <div className="d-flex justify-content-between small mb-2">
              <span className="text-muted">Students</span>
              <span className="fw-semibold">{totalStudents}</span>
            </div>

            <div className="d-flex justify-content-between small mb-2">
              <span className="text-muted">Beds</span>
              <span className="fw-semibold">{bedList.join(", ") || "No beds"}</span>
            </div>

            <div className="progress" style={{ height: 8 }}>
              <div
                className={`progress-bar ${occupancyColor(occupancyRate)}`}
                style={{ width: `${occupancyRate}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) return <div className="text-center py-5">Loading tenants...</div>;

  return (
    <div className="page-wrapper">
      <div className="page-content">
        <div className="container-fluid mt-1">
          {/* Page Header */}
          <div className="row">
            <div className="col-sm-12">
              <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                <h4 className="page-title">Tenant</h4>
                <div>
                  <ol className="breadcrumb mb-0">
                    <li className="breadcrumb-item">
                      <Link to="/admin/dashboard">stayway</Link>
                    </li>
                    <li className="breadcrumb-item active">Tenant-info</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {/* Floor Cards */}
          <div className="row g-3">
            {floorNumbers.map((f) => (
              <FloorCard key={f} floorNumber={f} />
            ))}
          </div>

          {/* Stats Cards */}
          <div className="row g-3 mt-3">
            <div className="col-md-4 col-sm-12">
              <div className="card h-100 shadow-sm" onClick={scrollToTable} role="button">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-purple">
                    <FaUsers size={18} color="#fff" />
                  </div>
                  <div>
                    <p className="text-muted text-uppercase mb-1 fs-12">Total Students</p>
                    <h4 className="mb-0 mt-1 fw-semibold">{floorStats.totalStudents}</h4>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-4 col-sm-12">
              <div className="card h-100 shadow-sm" onClick={scrollToTable} role="button">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-green">
                    <FaUsers size={18} color="#fff" />
                  </div>
                  <div>
                    <p className="text-muted text-uppercase mb-1 fs-12">Active Students</p>
                    <h4 className="mb-0 mt-1 fw-semibold">{floorStats.active}</h4>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-4 col-sm-12">
              <div className="card h-100 shadow-sm" onClick={scrollToTable} role="button">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-red">
                    <FaUserAlt size={18} color="#fff" />
                  </div>
                  <div>
                    <p className="text-muted text-uppercase mb-1 fs-12">Inactive</p>
                    <h4 className="mb-0 mt-1 fw-semibold">{floorStats.inactive}</h4>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Rooms Table */}
          <div className="mt-4" ref={tableRef}>
            {floorRooms.length === 0 && (
              <div className="card">
                <div className="card-body text-center text-muted py-5">No rooms on this floor.</div>
              </div>
            )}
            {floorRooms.map((room) => (
              <div className="card mb-3" key={room.id}>
                <div className="card-header d-flex justify-content-between align-items-center">
                  <h6 className="mb-0">
                    Room {room.number} • {room.type} • {room.sharing}
                  </h6>
                  <div>
                    <button
                      className="btn rounded-pill btn-outline-primary btn-sm"
                      onClick={() => openAddTenant(room.id)}
                    >
                      <FaPlus size={14} className="me-1" color="#0d6efd" /> Add Tenant
                    </button>
                    <button
                      className="btn rounded-pill btn-outline-success btn-sm ms-2"
                      onClick={() => openAddBed(room.id)}
                    >
                      <FaPlus size={14} className="me-1" /> Add Bed
                    </button>
                  </div>
                </div>
                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light text-nowrap">
                        <tr>
                          <th>Name</th>
                          <th>Mobile</th>
                          <th>Bed</th>
                          <th>Status</th>
                          <th>Join Date</th>
                          <th>Fee Due</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="text-nowrap">
                        {room.students.length > 0 ? (
                          room.students.map((t) => (
                            <tr key={t.id}>
                              <td>{t.name}</td>
                              <td>{t.phone}</td>
                              <td>
                                {bedsData[room.id] && bedsData[room.id].length > 0
                                  ? bedsData[room.id].map((b) => b.name).join(", ")
                                  : t.bed || <span className="text-muted">No bed</span>}
                              </td>
                              <td>
                                <span
                                  className={`badge ${
                                    t.status === "Active"
                                      ? "bg-success text-white"
                                      : "bg-secondary text-white"
                                  }`}
                                >
                                  {t.status}
                                </span>
                              </td>
                              <td>{t.joinDate}</td>
                              <td>
                                {parseInt(t.feeDue || 0, 10) > 0 ? (
                                  <span className="text-danger">₹ {t.feeDue}</span>
                                ) : (
                                  <span className="text-success">₹ 0</span>
                                )}
                              </td>
                              <td className="text-end">
                                <div className="btn-group me-2">
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-secondary dropdown-toggle"
                                    data-bs-toggle="dropdown"
                                  >
                                    Move
                                  </button>
                                  <ul className="dropdown-menu dropdown-menu-end">
                                    {floorRooms
                                      .filter((r) => r.id !== room.id)
                                      .map((r) => (
                                        <li key={r.id}>
                                          <button
                                            className="dropdown-item"
                                            onClick={() => moveTenant(room.id, t, r.id)}
                                          >
                                            To Room {r.number}
                                          </button>
                                        </li>
                                      ))}
                                  </ul>
                                </div>
                                <button
                                  className="btn btn-sm btn-outline-primary me-2"
                                  onClick={() => openEditTenant(room.id, t)}
                                >
                                  <FaEdit size={14} color="#0d6efd" />
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => deleteTenant(room.id, t.id)}
                                >
                                  <FaTrash size={14} color="#dc3545" />
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="7" className="text-center text-muted py-4">
                              No tenants in this room. Click “Add Tenant”.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tenant Modal and Bed Modal code remains same as above */}
          {/* Add the same modals as in your previous code */}
        </div>

        <style>{`
          .icon-circle {
            width: 40px;
            height: 40px;
            border-radius: 10px;
            display:flex;
            align-items:center;
            justify-content:center;
            box-shadow: 0 8px 20px rgba(15,23,42,0.06);
            transition: transform .18s ease, box-shadow .18s ease;
          }
          .gradient-purple { background: linear-gradient(135deg,#7b2ff7,#f107a3); }
          .gradient-green { background: linear-gradient(135deg,#42e695,#3bb2b8); }
          .gradient-red { background: linear-gradient(135deg,#ff416c,#ff4b2b); }
        `}</style>
      </div>
    </div>
  );
};

export default Tenants;
