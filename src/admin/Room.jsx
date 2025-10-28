
// src/Room.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";

const API_BASE = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");

// Fallback dataset used when backend is unavailable
const FALLBACK_ROOMS_BY_HOSTEL = {
  1: {
    1: [
      { id: 101, number: "101", type: "Standard", sharing: "Double", vacancy: "Occupied", rent: 250 },
      { id: 102, number: "102", type: "Standard", sharing: "Triple", vacancy: "Vacant", rent: 200 },
      { id: 103, number: "103", type: "Deluxe", sharing: "Single", vacancy: "Occupied", rent: 400 },
    ],
    2: [
      { id: 201, number: "201", type: "Standard", sharing: "Double", vacancy: "Vacant", rent: 250 },
      { id: 202, number: "202", type: "Premium", sharing: "Single", vacancy: "Occupied", rent: 500 },
    ],
  },
  2: {
    1: [
      { id: 1011, number: "101", type: "Standard", sharing: "Double", vacancy: "Vacant", rent: 220 },
      { id: 1021, number: "102", type: "Deluxe", sharing: "Single", vacancy: "Occupied", rent: 420 },
    ],
    2: [
      { id: 2011, number: "201", type: "Premium", sharing: "Single", vacancy: "Occupied", rent: 550 },
      { id: 2021, number: "202", type: "Standard", sharing: "Quad", vacancy: "Vacant", rent: 180 },
    ],
    3: [{ id: 3011, number: "301", type: "Standard", sharing: "Double", vacancy: "Vacant", rent: 240 }],
  },
  3: {
    1: [
      { id: 1101, number: "101", type: "Deluxe", sharing: "Double", vacancy: "Occupied", rent: 350 },
      { id: 1102, number: "102", type: "Standard", sharing: "Triple", vacancy: "Vacant", rent: 190 },
    ],
    2: [{ id: 1201, number: "201", type: "Standard", sharing: "Double", vacancy: "Occupied", rent: 260 }],
  },
};

const Room = () => {
  const { hostelId } = useParams();
  const navigate = useNavigate();
  const parsedHostelId = Number(hostelId) || 1;

  // --- hooks (stable order) ---
  const [roomData, setRoomData] = useState(() => FALLBACK_ROOMS_BY_HOSTEL[parsedHostelId] ?? FALLBACK_ROOMS_BY_HOSTEL[1]);
  const [currentFloor, setCurrentFloor] = useState(() => {
    const ds = FALLBACK_ROOMS_BY_HOSTEL[parsedHostelId] ?? FALLBACK_ROOMS_BY_HOSTEL[1];
    const fnums = Object.keys(ds).map(Number).sort((a, b) => a - b);
    return fnums.length ? fnums[0] : 1;
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showRoomModal, setShowRoomModal] = useState(false);
  const [showFloorModal, setShowFloorModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState({
    roomNumber: "",
    roomType: "",
    sharingType: "",
    vacancy: "Vacant",
    rent: "",
  });
  const [submitting, setSubmitting] = useState(false);

  // Derived floorNumbers for UI
  const floorNumbers = useMemo(() => Object.keys(roomData).map(Number).sort((a, b) => a - b), [roomData]);

  // Helper to normalize different backend shapes:
  // Accepts:
  // - { floors: { floorNumber: [rooms...] } }
  // - { floors: [ { floor: 1, rooms: [...] }, ... ] }
  // - [ { id, number, floor, ... }, ... ] (array of rooms with floor)
  // Returns mapping { floorNumber: [rooms...] }
  const normalizeRoomsResponse = (payload) => {
    if (!payload) return {};
    // If already has floors object
    if (payload.floors && typeof payload.floors === "object" && !Array.isArray(payload.floors)) {
      // Already { floors: { 1: [...], 2: [...] } }
      return payload.floors;
    }
    // If floors is an array of { floor, rooms }
    if (Array.isArray(payload.floors)) {
      const map = {};
      payload.floors.forEach((f) => {
        if (typeof f.floor !== "undefined") map[f.floor] = f.rooms || [];
      });
      return map;
    }
    // If backend returned an array of rooms with 'floor' property
    if (Array.isArray(payload)) {
      return payload.reduce((acc, room) => {
        const f = room.floor ?? 1;
        if (!acc[f]) acc[f] = [];
        acc[f].push(room);
        return acc;
      }, {});
    }
    // Unexpected shape
    return {};
  };

  // --- load rooms from backend ---
  useEffect(() => {
    let mounted = true;
    const fetchRooms = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = `${API_BASE || ""}/api/hostels/${parsedHostelId}/rooms`;
        const res = await axios.get(url);
        if (!mounted) return;

        if (res && res.data) {
          const normalized = normalizeRoomsResponse(res.data);
          // if normalization yields empty, try fallback variants
          if (Object.keys(normalized).length) {
            setRoomData(normalized);
            const floors = Object.keys(normalized).map(Number).sort((a, b) => a - b);
            if (floors.length) setCurrentFloor((prev) => (floors.includes(prev) ? prev : floors[0]));
          } else {
            // maybe res.data is already { 1: [...], 2: [...] }
            if (typeof res.data === "object" && !Array.isArray(res.data) && Object.keys(res.data).length) {
              setRoomData(res.data);
              const floors = Object.keys(res.data).map(Number).sort((a,b)=>a-b);
              if (floors.length) setCurrentFloor((prev) => (floors.includes(prev) ? prev : floors[0]));
            } else {
              // fallback
              setRoomData(FALLBACK_ROOMS_BY_HOSTEL[parsedHostelId] ?? FALLBACK_ROOMS_BY_HOSTEL[1]);
              setError("Unexpected server response shape for rooms; using fallback data.");
            }
          }
        } else {
          setRoomData(FALLBACK_ROOMS_BY_HOSTEL[parsedHostelId] ?? FALLBACK_ROOMS_BY_HOSTEL[1]);
          setError("Empty response from server; using fallback data.");
        }
      } catch (err) {
        console.warn("Failed to fetch rooms:", err?.message || err);
        setRoomData(FALLBACK_ROOMS_BY_HOSTEL[parsedHostelId] ?? FALLBACK_ROOMS_BY_HOSTEL[1]);
        setError("Failed to load rooms from server; using fallback data.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchRooms();
    return () => {
      mounted = false;
    };
  }, [parsedHostelId]);

  // When route param changes, ensure currentFloor exists
  useEffect(() => {
    const fnums = Object.keys(roomData).map(Number).sort((a, b) => a - b);
    if (fnums.length && !fnums.includes(currentFloor)) setCurrentFloor(fnums[0]);
  }, [roomData]); // eslint-disable-line

  // --- helpers for stats ---
  const calculateStats = () => {
    let totalRooms = 0;
    let totalOccupied = 0;
    let totalRevenue = 0;
    for (const floor in roomData) {
      const rooms = roomData[floor];
      totalRooms += rooms.length;
      totalOccupied += rooms.filter((r) => r.vacancy === "Occupied").length;
      totalRevenue += rooms.reduce((sum, r) => (r.vacancy === "Occupied" ? sum + (Number(r.rent) || 0) : sum), 0);
    }
    const occupancyRate = totalRooms ? Math.round((totalOccupied / totalRooms) * 100) : 0;
    const vacantRooms = totalRooms - totalOccupied;
    return { occupancyRate, totalRevenue, vacantRooms };
  };
  const stats = calculateStats();

  // --- CRUD operations (backend) ---

  // helper to update local roomData immutably
  const applyLocalRoomData = (updater) => setRoomData((prev) => {
    const copy = { ...prev };
    return updater(copy);
  });

  // Add or update room
  const saveRoom = async (e) => {
    e && e.preventDefault && e.preventDefault();

    // basic validation
    if (!formData.roomNumber || !formData.roomType || !formData.sharingType || formData.rent === "") {
      alert("Please fill required fields.");
      return;
    }

    const payload = {
      number: formData.roomNumber,
      type: formData.roomType,
      sharing: formData.sharingType,
      vacancy: formData.vacancy || "Vacant",
      rent: Number(formData.rent || 0),
      floor: currentFloor,
    };

    // optimistic UI
    if (editingRoom) {
      // update local copy immediately
      const snapshot = JSON.parse(JSON.stringify(roomData));
      applyLocalRoomData((copy) => {
        copy[currentFloor] = (copy[currentFloor] || []).map((r) => (r.id === editingRoom.id ? { ...r, ...payload, id: editingRoom.id } : r));
        return copy;
      });

      try {
        setSubmitting(true);
        const url = `${API_BASE || ""}/api/hostels/${parsedHostelId}/rooms/${editingRoom.id}`;
        const res = await axios.put(url, payload);
        if (res && res.data) {
          // ensure local matches server
          applyLocalRoomData((copy) => {
            copy[currentFloor] = (copy[currentFloor] || []).map((r) => (r.id === editingRoom.id ? res.data : r));
            return copy;
          });
        }
      } catch (err) {
        console.error("Update room failed:", err);
        alert("Failed to update room. Reverting local change.");
        // rollback by refetching
        await reloadRooms();
      } finally {
        setSubmitting(false);
      }
    } else {
      // add new room
      const tempId = Date.now() * -1;
      const tempRoom = { id: tempId, ...payload };

      applyLocalRoomData((copy) => {
        copy[currentFloor] = [...(copy[currentFloor] || []), tempRoom];
        return copy;
      });

      try {
        setSubmitting(true);
        const url = `${API_BASE || ""}/api/hostels/${parsedHostelId}/rooms`;
        const res = await axios.post(url, payload);
        if (res && res.data) {
          // replace temp with server response or append returned room
          applyLocalRoomData((copy) => {
            copy[currentFloor] = (copy[currentFloor] || []).map((r) => (r.id === tempId ? res.data : r));
            return copy;
          });
        } else {
          // fallback: reload rooms
          await reloadRooms();
        }
      } catch (err) {
        console.error("Add room failed:", err);
        // rollback
        applyLocalRoomData((copy) => {
          copy[currentFloor] = (copy[currentFloor] || []).filter((r) => r.id !== tempId);
          return copy;
        });
        alert("Failed to add room. Reverted local change.");
      } finally {
        setSubmitting(false);
      }
    }

    // close modal
    setShowRoomModal(false);
    setEditingRoom(null);
    setFormData({ roomNumber: "", roomType: "", sharingType: "", vacancy: "Vacant", rent: "" });
  };

  const deleteRoom = async (roomId) => {
    if (!window.confirm("Are you sure you want to delete this room?")) return;

    const snapshot = JSON.parse(JSON.stringify(roomData));
    // optimistic remove
    applyLocalRoomData((copy) => {
      copy[currentFloor] = (copy[currentFloor] || []).filter((r) => r.id !== roomId);
      return copy;
    });

    try {
      const url = `${API_BASE || ""}/api/hostels/${parsedHostelId}/rooms/${roomId}`;
      await axios.delete(url);
    } catch (err) {
      console.error("Delete room failed:", err);
      alert("Failed to delete room. Reverting.");
      setRoomData(snapshot); // rollback
    }
  };

  // Add new floor (backend)
  const addNewFloor = async (e) => {
    e.preventDefault();
    const floorNumber = parseInt(e.target.elements["floor-number"].value, 10);
    const totalRooms = parseInt(e.target.elements["total-rooms"].value, 10);
    if (!floorNumber || !totalRooms) return;

    if (roomData[floorNumber]) {
      alert(`Floor ${floorNumber} already exists.`);
      return;
    }

    // prepare initial rooms (same logic as before)
    const newRooms = [];
    for (let i = 1; i <= totalRooms; i++) {
      const roomId = floorNumber * 100 + i;
      newRooms.push({
        id: roomId,
        number: `${floorNumber}${i < 10 ? "0" : ""}${i}`,
        type: "Standard",
        sharing: "Double",
        vacancy: "Vacant",
        rent: 200,
      });
    }

    // optimistic update locally
    applyLocalRoomData((copy) => ({ ...copy, [floorNumber]: newRooms }));

    // POST to backend
    try {
      setSubmitting(true);
      const url = `${API_BASE || ""}/api/hostels/${parsedHostelId}/floors`;
      const res = await axios.post(url, { floorNumber, rooms: newRooms });
      if (res && res.data) {
        // if server returns created floor or rooms, update local state to match
        const normalized = normalizeRoomsResponse(res.data);
        if (Object.keys(normalized).length) {
          setRoomData((prev) => ({ ...prev, ...normalized }));
        } else {
          // otherwise leave optimistic local data
        }
      }
      setShowFloorModal(false);
      setCurrentFloor(floorNumber);
      alert(`Floor ${floorNumber} with ${totalRooms} rooms added successfully!`);
    } catch (err) {
      console.error("Add floor failed:", err);
      // rollback by reloading
      await reloadRooms();
      alert("Failed to add floor. Reverted.");
    } finally {
      setSubmitting(false);
    }
  };

  // reload from server (useful for rollbacks)
  const reloadRooms = async () => {
    setLoading(true);
    setError(null);
    try {
      const url = `${API_BASE || ""}/api/hostels/${parsedHostelId}/rooms`;
      const res = await axios.get(url);
      if (res && res.data) {
        const normalized = normalizeRoomsResponse(res.data);
        if (Object.keys(normalized).length) setRoomData(normalized);
      }
    } catch (err) {
      console.warn("reloadRooms failed:", err);
      setRoomData(FALLBACK_ROOMS_BY_HOSTEL[parsedHostelId] ?? FALLBACK_ROOMS_BY_HOSTEL[1]);
      setError("Failed to reload rooms; using fallback.");
    } finally {
      setLoading(false);
    }
  };

  // UI handlers
  const openRoomModal = (room = null) => {
    if (room) {
      setEditingRoom(room);
      setFormData({
        roomNumber: room.number,
        roomType: room.type,
        sharingType: room.sharing,
        vacancy: room.vacancy,
        rent: room.rent?.toString?.() ?? "",
      });
    } else {
      setEditingRoom(null);
      setFormData({
        roomNumber: "",
        roomType: "",
        sharingType: "",
        vacancy: "Vacant",
        rent: "",
      });
    }
    setShowRoomModal(true);
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="page-content">
          <div className="container-fluid">
            <div className="card">
              <div className="card-body text-center py-5">Loading rooms...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // occupancy helper for card
  const occupancyColor = (rate) => {
    if (rate >= 80) return "bg-danger";
    if (rate >= 50) return "bg-warning";
    return "bg-success";
  };

  return (
    <div className="page-wrapper">
      <div className="page-content">
        <div className="container-fluid mt-3">
          <div className="d-md-flex justify-content-md-between align-items-center  mb-3">
            <h4 className="page-title mb-2 mb-md-0">Hostel {parsedHostelId} — Floors</h4>
            <div>
              <Link to="/admin/property/rooms+*-" className="btn btn-secondary btn-sm me-2">Back to Hostels</Link>
              <span className="badge bg-info text-dark">Hostel ID: {parsedHostelId}</span>
            </div>
          </div>

          {error && (
            <div className="row mb-3">
              <div className="col-12">
                <div className="alert alert-warning">{error}</div>
              </div>
            </div>
          )}

          <div className="row g-3">
            {floorNumbers.map((f) => {
              const rooms = roomData[f] || [];
              const totalRooms = rooms.length;
              const occupiedRooms = rooms.filter((r) => r.vacancy === "Occupied").length;
              const totalRevenue = rooms.reduce((sum, r) => (r.vacancy === "Occupied" ? sum + (Number(r.rent) || 0) : sum), 0);
              const occupancyRate = totalRooms ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

              return (
                <div key={f} className="col-12 col-sm-6 col-lg-4">
                  <div className="card h-100 shadow-sm hover-shadow cursor-pointer bg-corner-img" onClick={() => setCurrentFloor(f)} role="button">
                    <div className="card-header d-flex justify-content-between align-items-center">
                      <h6 className="mb-0 d-flex align-items-center"><i className="fas fa-building me-2 text-primary"></i>Floor {f}</h6>
                      <span className="badge bg-light text-dark fw-semibold">{occupancyRate}% Occupied</span>
                    </div>
                    <div className="card-body">
                      <div className="d-flex justify-content-between small mb-2"><span className="text-muted">No. of Rooms</span><span className="fw-semibold">{totalRooms}</span></div>
                      <div className="d-flex justify-content-between small mb-2"><span className="text-muted">Occupied</span><span className="fw-semibold">{occupiedRooms}</span></div>
                      <div className="d-flex justify-content-between small mb-2"><span className="text-muted">Available</span><span className="fw-semibold">{totalRooms - occupiedRooms}</span></div>
                      <div className="d-flex justify-content-between small mb-3"><span className="text-muted">Total Revenue</span><span className="fw-semibold text-success">₹ {totalRevenue}</span></div>
                      <div className="position-relative progress-hover mt-2">
                        <div className="progress" style={{ height: 8 }}>
                          <div className={`progress-bar ${occupancyColor(occupancyRate)}`} role="progressbar" style={{ width: `${occupancyRate}%` }} aria-valuenow={occupancyRate} aria-valuemin="0" aria-valuemax="100" />
                        </div>
                        <span className="progress-label">{occupancyRate}% Occupied</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="col-12 col-sm-6 col-lg-4">
              <div className="card h-100 border-2 border-secondary-subtle add-floor-dashed text-center align-items-center justify-content-center d-flex p-4 cursor-pointer" role="button" onClick={() => setShowFloorModal(true)}>
                <div className="text-muted">
                  <i className="fas fa-plus-circle fs-2 mb-2 d-block"></i>
                  <div className="fw-semibold">Add New Floor</div>
                </div>
              </div>
            </div>
          </div>

          {/* Rooms table */}
          <div className="card mt-4">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h6 className="mb-0">Rooms — Floor {currentFloor}</h6>
              <button className="btn rounded-pill btn-outline-primary btn-sm" onClick={() => openRoomModal()}> <i className="fas fa-plus me-1"></i> Add Room</button>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Room No</th>
                      <th>Type</th>
                      <th>Sharing</th>
                      <th>Vacancy</th>
                      <th>Rent</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roomData[currentFloor] && roomData[currentFloor].length > 0 ? (
                      roomData[currentFloor].map((room) => (
                        <tr key={room.id}>
                          <td>{room.number}</td>
                          <td>{room.type}</td>
                          <td>{room.sharing}</td>
                          <td>{room.vacancy === "Occupied" ? <span className="badge bg-soft-danger text-danger border">{room.vacancy}</span> : <span className="badge bg-soft-success text-success border">{room.vacancy}</span>}</td>
                          <td>₹ {room.rent}</td>
                          <td className="text-end">
                            <button className="btn btn-sm btn-outline-primary me-2" title="Edit Room" onClick={() => openRoomModal(room)}><i className="las la-edit"></i></button>
                            <button className="btn btn-sm btn-outline-danger" title="Delete Room" onClick={() => deleteRoom(room.id)} disabled={submitting}><i className="las la-trash"></i></button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center text-muted py-4">No rooms found. Click “Add Room”.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Room Modal */}
          {showRoomModal && (
            <div className="modal fade show d-block" tabIndex="-1" role="dialog" onClick={() => setShowRoomModal(false)}>
              <div className="modal-dialog modal-dialog-centered" role="document" onClick={(e) => e.stopPropagation()}>
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">{editingRoom ? "Edit Room" : "Add New Room"}</h5>
                    <button type="button" className="btn-close" onClick={() => setShowRoomModal(false)}></button>
                  </div>
                  <form onSubmit={saveRoom}>
                    <div className="modal-body">
                      <div className="mb-3">
                        <label className="form-label">Room Number</label>
                        <input type="text" name="roomNumber" className="form-control" value={formData.roomNumber} onChange={(e) => setFormData((p)=>({...p, roomNumber: e.target.value}))} required />
                      </div>
                      <div className="mb-3">
                        <label className="form-label">Room Type</label>
                        <select name="roomType" className="form-select" value={formData.roomType} onChange={(e)=>setFormData((p)=>({...p, roomType: e.target.value}))} required>
                          <option value="">Select</option>
                          <option value="Standard">Standard</option>
                          <option value="Deluxe">Deluxe</option>
                          <option value="Premium">Premium</option>
                        </select>
                      </div>
                      <div className="mb-3">
                        <label className="form-label">Sharing Type</label>
                        <select name="sharingType" className="form-select" value={formData.sharingType} onChange={(e)=>setFormData((p)=>({...p, sharingType: e.target.value}))} required>
                          <option value="">Select</option>
                          <option value="Single">Single</option>
                          <option value="Double">Double</option>
                          <option value="Triple">Triple</option>
                          <option value="Quad">Quad</option>
                        </select>
                      </div>
                      <div className="mb-3">
                        <label className="form-label">Vacancy</label>
                        <select name="vacancy" className="form-select" value={formData.vacancy} onChange={(e)=>setFormData((p)=>({...p, vacancy: e.target.value}))}>
                          <option value="Vacant">Vacant</option>
                          <option value="Occupied">Occupied</option>
                        </select>
                      </div>
                      <div className="mb-0">
                        <label className="form-label">Rent (₹)</label>
                        <input type="number" name="rent" className="form-control" value={formData.rent} onChange={(e)=>setFormData((p)=>({...p, rent: e.target.value}))} min="0" required />
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-light" onClick={() => setShowRoomModal(false)}>Cancel</button>
                      <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? "Saving..." : "Save Room"}</button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Floor Modal */}
          {showFloorModal && (
            <div className="modal fade show d-block" tabIndex="-1" role="dialog" onClick={() => setShowFloorModal(false)}>
              <div className="modal-dialog modal-dialog-centered" role="document" onClick={(e) => e.stopPropagation()}>
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">Add New Floor</h5>
                    <button type="button" className="btn-close" onClick={() => setShowFloorModal(false)}></button>
                  </div>
                  <form onSubmit={addNewFloor}>
                    <div className="modal-body">
                      <div className="mb-3">
                        <label className="form-label">Floor Number</label>
                        <input type="number" name="floor-number" className="form-control" min="1" defaultValue={Math.max(...floorNumbers, 0) + 1} required />
                      </div>
                      <div className="mb-0">
                        <label className="form-label">Total Rooms</label>
                        <input type="number" name="total-rooms" className="form-control" min="1" defaultValue="5" required />
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-light" onClick={() => setShowFloorModal(false)}>Cancel</button>
                      <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? "Adding..." : "Add Floor"}</button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          <footer className="footer d-print-none mt-5">
              <div className="container-fluid">
                <p className="text-muted mb-0 text-end">
                  Developed by <span className="fw-bold">Design Career Metrics</span>
                </p>
              </div>
            </footer>
        </div>
      </div>
    </div>
  );
};

export default Room;
