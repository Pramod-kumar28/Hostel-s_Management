// src/MessMenu.jsx
import React, { useState, useEffect } from "react";
import axiosClient from "../Utils/axiosClient";

const MEAL_TYPES = ["BREAKFAST", "LUNCH", "SNACKS", "DINNER"];

function MessMenu() {
  // ===== Timings state =====
  const [timings, setTimings] = useState({
    breakfast: "7:30 AM – 9:00 AM",
    lunch: "12:30 PM – 2:00 PM",
    snacks: "5:00 PM – 6:00 PM",
    dinner: "7:30 PM – 9:00 PM",
  });
  const [currentTimings, setCurrentTimings] = useState(timings);
  const [showTimingsModal, setShowTimingsModal] = useState(false);

  // ===== Menu state =====
  const [menuList, setMenuList] = useState([]);
  const [currentMenu, setCurrentMenu] = useState({
    date: "",
    meal_type: "BREAKFAST",
    items: [""],
  });
  const [isEditing, setIsEditing] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);

  // ===== Loading & error =====
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ===== Load menu =====
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");
        const menuRes = await axiosClient.get("/api/v1/mess-menu");
        if (Array.isArray(menuRes.data)) setMenuList(menuRes.data);
      } catch (err) {
        console.error("Failed to load mess data:", {
          message: err.message,
          status: err.response?.status,
          data: err.response?.data,
          url: err.config?.url,
        });
        setError("Failed to load mess data. Using defaults.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // ===== Handlers =====
  const handleTimingsChange = (e) => {
    setCurrentTimings({ ...currentTimings, [e.target.name]: e.target.value });
  };

  const handleUpdateTimings = () => {
    setTimings(currentTimings);
    setShowTimingsModal(false);
  };

  const handleChange = (e, index = null) => {
    if (e.target.name === "items") {
      const newItems = [...currentMenu.items];
      newItems[index] = e.target.value;
      setCurrentMenu({ ...currentMenu, items: newItems });
    } else {
      setCurrentMenu({ ...currentMenu, [e.target.name]: e.target.value });
    }
  };

  const addItemField = () =>
    setCurrentMenu({ ...currentMenu, items: [...currentMenu.items, ""] });

  const removeItemField = (index) => {
    const newItems = [...currentMenu.items];
    newItems.splice(index, 1);
    setCurrentMenu({ ...currentMenu, items: newItems });
  };

  const handleAddMenu = async () => {
    if (
      !currentMenu.date ||
      !currentMenu.meal_type ||
      currentMenu.items.length === 0 ||
      currentMenu.items.some((i) => i.trim() === "")
    ) {
      alert("Please fill all fields and add at least one item!");
      return;
    }
    try {
      const res = await axiosClient.post("/api/v1/mess-menu", currentMenu);
      setMenuList((prev) => [...prev, res.data || currentMenu]);
      resetMenuForm();
      setShowMenuModal(false);
    } catch (err) {
      console.error("Failed to add menu:", err.response || err);
      alert("Failed to add menu: " + (err.response?.data?.detail || err.message));
    }
  };

  const handleEditMenu = (menu) => {
    setIsEditing(true);
    setCurrentMenu(menu);
    setShowMenuModal(true);
  };

  const handleUpdateMenu = async () => {
    try {
      const res = await axiosClient.put(
        `/api/v1/mess-menu/${currentMenu.id}`,
        currentMenu
      );
      setMenuList((prev) =>
        prev.map((m) => (m.id === currentMenu.id ? res.data || currentMenu : m))
      );
      resetMenuForm();
      setShowMenuModal(false);
    } catch (err) {
      console.error("Failed to update menu:", err.response || err);
      alert("Failed to update menu: " + (err.response?.data?.detail || err.message));
    }
  };

  const handleDeleteMenu = async (id) => {
    if (!window.confirm("Are you sure you want to delete this entry?")) return;
    try {
      await axiosClient.delete(`/api/v1/mess-menu/${id}`);
      setMenuList((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error("Failed to delete menu:", err.response || err);
      alert("Failed to delete menu: " + (err.response?.data?.detail || err.message));
    }
  };

  const resetMenuForm = () => {
    setIsEditing(false);
    setCurrentMenu({ date: "", meal_type: "BREAKFAST", items: [""] });
  };

  // ===== Loading UI =====
  if (loading) return <div className="text-center py-5">Loading mess data...</div>;

  return (
    <div className="page-wrapper">
      <div className="page-content container-fluid">
        {/* ===== Mess Timings ===== */}
        <h4 className="mb-3">Mess Timings</h4>
        {error && <div className="alert alert-warning">{error}</div>}

        <div className="card mb-4">
          <div className="card-body d-flex justify-content-between align-items-center">
            <div className="row w-100">
              {["breakfast", "lunch", "snacks", "dinner"].map((meal) => (
                <div className="col-md-3" key={meal}>
                  <strong>{meal.charAt(0).toUpperCase() + meal.slice(1)}:</strong>{" "}
                  {timings[meal]}
                </div>
              ))}
            </div>
            <button
              className="btn btn-outline-warning btn-sm"
              onClick={() => setShowTimingsModal(true)}
            >
              Edit Timings
            </button>
          </div>
        </div>

        {/* ===== Mess Menu Details ===== */}
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h4>Mess Menu Details</h4>
          <button
            className="btn btn-primary"
            onClick={() => {
              resetMenuForm();
              setShowMenuModal(true);
            }}
          >
            Add Menu
          </button>
        </div>

        {/* ===== Menu Table ===== */}
        <div className="table-responsive">
          {menuList.length === 0 ? (
            <p>No menu added yet.</p>
          ) : (
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th>Date</th>
                  {MEAL_TYPES.map((m) => (
                    <th key={m}>{m}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {menuList.map((menu) => (
                  <tr key={menu.id}>
                    <td>{menu.date}</td>
                    {MEAL_TYPES.map((m) => (
                      <td key={m}>{menu.meal_type === m ? menu.items.join(", ") : "-"}</td>
                    ))}
                    <td>
                      <button
                        className="btn btn-sm btn-warning me-1"
                        onClick={() => handleEditMenu(menu)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteMenu(menu.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* ===== Timings Modal ===== */}
        {showTimingsModal && (
          <div className="modal fade show d-block" tabIndex="-1">
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header bg-primary text-white">
                  <h5 className="modal-title">Edit Mess Timings</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowTimingsModal(false)}
                  ></button>
                </div>
                <div className="modal-body">
                  {["breakfast", "lunch", "snacks", "dinner"].map((meal) => (
                    <div className="mb-2" key={meal}>
                      <label>{meal.charAt(0).toUpperCase() + meal.slice(1)}</label>
                      <input
                        type="text"
                        className="form-control"
                        name={meal}
                        value={currentTimings[meal]}
                        onChange={handleTimingsChange}
                      />
                    </div>
                  ))}
                </div>
                <div className="modal-footer">
                  <button
                    className="btn btn-primary w-100"
                    onClick={handleUpdateTimings}
                  >
                    Save Timings
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===== Menu Modal ===== */}
        {showMenuModal && (
          <div className="modal fade show d-block" tabIndex="-1">
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header bg-primary text-white">
                  <h5 className="modal-title">{isEditing ? "Edit Menu" : "Add Menu"}</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowMenuModal(false)}
                  ></button>
                </div>
                <div className="modal-body">
                  <div className="mb-2">
                    <label>Date</label>
                    <input
                      type="date"
                      className="form-control"
                      name="date"
                      value={currentMenu.date}
                      onChange={handleChange}
                      min={new Date().toISOString().split("T")[0]}
                    />
                  </div>
                  <div className="mb-2">
                    <label>Meal Type</label>
                    <select
                      className="form-control"
                      name="meal_type"
                      value={currentMenu.meal_type}
                      onChange={handleChange}
                    >
                      {MEAL_TYPES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-2">
                    <label>Items</label>
                    {currentMenu.items.map((item, index) => (
                      <div className="d-flex mb-1" key={index}>
                        <input
                          type="text"
                          className="form-control me-1"
                          value={item}
                          onChange={(e) => handleChange(e, index)}
                          name="items"
                        />
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => removeItemField(index)}
                        >
                          -
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm mt-1"
                      onClick={addItemField}
                    >
                      Add Item
                    </button>
                  </div>
                </div>
                <div className="modal-footer">
                  {isEditing ? (
                    <button
                      className="btn btn-warning w-100"
                      onClick={handleUpdateMenu}
                    >
                      Update Menu
                    </button>
                  ) : (
                    <button
                      className="btn btn-primary w-100"
                      onClick={handleAddMenu}
                    >
                      Add Menu
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MessMenu;
