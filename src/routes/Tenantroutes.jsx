import React from "react";
import { Routes, Route } from "react-router-dom";

import Layout from "../tenant/components/Layout";
import Complaints from "../tenant/Complaints";
import StudentDashboard from "../tenant/Dashboard";
import LeaveApplication from "../tenant/Leaveapplication";
import FoodMenuPage from "../tenant/Foodmenu";
import Notifications from "../tenant/Notification";
import TenantApp from "../tenant/Payment";
import HostelAdminProfile from "../tenant/Profile";
import SuperAdminReports from "../tenant/ReportPage";
import TenantSettings from "../tenant/Settings";
import NotFound404 from "../authentication/NotFound404";

function Tenantroutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="food-menu" element={<FoodMenuPage />} />
        <Route path="leave-application" element={<LeaveApplication />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="payment" element={<TenantApp />} />
        <Route path="profile" element={<HostelAdminProfile />} />
        <Route path="reportpage" element={<SuperAdminReports />} />
        <Route path="settings" element={<TenantSettings />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFound404 />} />
    </Routes>
  );
}

export default Tenantroutes;
