import { useState } from 'react'
import './App.css'
import HomePage from './components/Pages/HomePage/HomePage.jsx'
import { HashRouter, Routes, Route } from "react-router-dom";
import Dashboard from './components/Pages/Dashboard/Dashboard'
import Settings from './components/Pages/Settings/Settings.jsx';
import Reports from './components/Pages/Report/Report.jsx';
import Signup from './components/Pages/SignUp/Signup.jsx';
import { Provider } from 'react-redux';
import store from './redux/store.js';
import Login from './components/Pages/Login/Login.jsx';


function App() {

  return (
    <>
   <Provider store={store}>
     <HashRouter>
      <Routes>
        <Route path="/" element={<Signup/>} />
        <Route path="/login" element={<Login/>} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/report" element={<Reports />} />

      </Routes>
    </HashRouter>
   </Provider>
    </>
  )
}

export default App
