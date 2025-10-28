import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Adminroutes from "./routes/Adminroutes";
import Superadminroutes from "./routes/Superadminroutes";
import Tenantroutes from "./routes/Tenantroutes";
import Home from "./components/Home";
import LoginPage from "./authentication/LoginPage";
import RegisterPage from "./authentication/RegisterPage";
import ResetPassword from "./authentication/ResetPassword";
import NewPassword from "./authentication/NewPassword";
import AboutApp from "./components/About";
import Services from "./components/Features";
import SubscriptionP from "./components/Subscription";
import ContactPage from "./components/ContactPage";
import Rooms from "./components/Rooms";
import LoginWithOTP from "./authentication/LoginWithOTP";
import VerifyOTP from "./authentication/VerifyOTP";
import HostelDownload from "./components/DownloadApp";
import Home2 from "./components/Home2";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutApp/>}/>
        <Route path="/services" element={<Services/>} />
        <Route path="/subscription" element={<SubscriptionP/>}/>
        <Route path="/contact" element={<ContactPage/>}/>
        <Route path="/rooms" element={<Rooms/>}/>
        <Route path="/download" element={<HostelDownload/>}/>
        <Route path="/home1" element={<Home2/>}/>


        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/new-password" element={<NewPassword />} />
        <Route path="/LoginWithOTP" element={<LoginWithOTP/>}/>
        <Route path="/verify-otp" element={<VerifyOTP/>}/>

        {/* Nested route groups */}
        <Route path="/admin/*" element={<Adminroutes />} />
        <Route path="/superadmin/*" element={<Superadminroutes />} />
        <Route path="/tenant/*" element={<Tenantroutes />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
