import React from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "../superadmin/components/Layout";

// Pages
import Dashboard from "../superadmin/Dashboard";
import DuesPage from "../superadmin/Dues";
import HostelAdminProfile from "../superadmin/HostelAdminProfile";
import SuperAdminHostels from "../superadmin/Hostellist";
import Notification from "../superadmin/Notification";
import TransactionsPage from "../superadmin/Paid";
import Payment from "../superadmin/Payment";
import Properties from "../superadmin/Properties";
import SuperAdminReports from "../superadmin/ReportPage";
import SubscriptionPage from "../superadmin/Subscription";
import NotFound404 from "../authentication/NotFound404";
import Complaints from "../superadmin/Complaints";
import SuperAdminSettingsPage from "../superadmin/SuperadminSettings";
import AddHostelSuper from "../superadmin/AddHostel";

function Superadminroutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="dues" element={<DuesPage />} />
        <Route path="profile" element={<HostelAdminProfile />} />
        <Route path="hostel-list" element={<SuperAdminHostels />} />
        <Route path="notifications" element={<Notification />} />
        <Route path="paid" element={<TransactionsPage />} />
        <Route path="payment" element={<Payment />} />
        <Route path="properties" element={<Properties />} />
        <Route path="reports" element={<SuperAdminReports />} />
        <Route path="subscription" element={<SubscriptionPage />} />
        <Route path="complaints" element={<Complaints/>}/>
        <Route path="settings" element={<SuperAdminSettingsPage/>}/>
        <Route path="addhostel" element={<AddHostelSuper/>}/>
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<NotFound404 />} />
    </Routes>
  );
}

export default Superadminroutes;