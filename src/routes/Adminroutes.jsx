import React from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "../admin/components/Layout";

// Pages
import AddTenant from "../admin/Addtenant";
import Notification from "../admin/Notification";
import Complaints from "../admin/Complaints";
import Offlinetransaction from "../admin/Offlinetransaction";
import Onlinetransaction from "../admin/Onlinetransaction";
import Payment from "../admin/Payment";
import Room from "../admin/Room";
import Tenants from "../admin/Tenant";
import Dashboard from "../admin/Dashboard";
import HostelAdminProfile from "../admin/HostelAdminProfile";
import MessMenu from "../admin/MessMenu";
import ReportPage from "../admin/ReportPage";
import Dues from "../admin/Dues";
import SubscriptionPage from "../admin/Subscription";
import NotFound404 from "../authentication/NotFound404";
import Hostels from "../admin/Hostels";
import AdminSettingsPage from "../admin/Adminsettings";
import AddHostel from "../admin/Addhostel";
import TemporaryResidents from "../admin/TemporaryResidents";


function Adminroutes() {
  return (
    <Routes>
      {/* Layout with sidebar/topbar */}
      <Route element={<Layout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="profile" element={<HostelAdminProfile />} />
        <Route path="persons/addtenant" element={<AddTenant />} />
        <Route path="persons/tenant" element={<Tenants />} />
        <Route path="notifications" element={<Notification />} />
        <Route path="offlinetransaction" element={<Offlinetransaction />} />
        <Route path="onlinetransaction" element={<Onlinetransaction />} />
        <Route path="payment" element={<Payment />} />
        <Route path="property/rooms" element={<Hostels />} />
        <Route path="property/room/:id" element={<Room/>}/>
        <Route path="foodmenu" element={<MessMenu />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="reports" element={<ReportPage />} />
        <Route path="dues" element={<Dues />} />
        <Route path="subscription" element={<SubscriptionPage />} />
        <Route path="settings" element={<AdminSettingsPage/>} />
        <Route path="/addhostels" element={<AddHostel />} />
        <Route path="/temporarystay" element={<TemporaryResidents/>}/>

      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFound404 />} />
    </Routes>
  );
}

export default Adminroutes;
