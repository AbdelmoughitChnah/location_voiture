import React from "react";
import "./Home.css";
import { Link, useNavigate } from "react-router-dom";
import Section from "./section";
import Login from "../Auth/login";
import Register from "../Auth/register";
import Contact from "../Contact/contact";
import AboutUs from "../AboutUs/AboutUs";
import Nosvoitures from "../nosvoitures/nosvoitures";

import { Route, Routes } from "react-router-dom";
import Addvoiteur from "../admin/crudvoiteur/Addvoiteur";

const Header = () => {
  const navigate = useNavigate()
  function logOut() {
    localStorage.clear();
    navigate('/register')

  }
  return (
    <div className="mb-5">
      <nav className="navbar fixed-top navbar-expand-lg">
        <div className="container">
          <Link className="navbar-brand" to={"/"}>
            <img
              src={require("../img/automotive-car-showroom-dealer-logo-vector-31695244-removebg-preview.png")}
              alt="Bootstrap"
              width="140"
              height="50"
            />
          </Link>
          <div
            className="offcanvas offcanvas-end"
            tabIndex="-1"
            id="offcanvasNavbar"
            aria-labelledby="offcanvasNavbarLabel"
          >
            <div className="offcanvas-header">
              <h5 className="offcanvas-title" id="offcanvasNavbarLabel">
                Car Dealer
              </h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="offcanvas"
                aria-label="Close"
              ></button>
            </div>
            <div className="offcanvas-body">
              {localStorage.getItem("user-info") ? (
                <ul className="navbar-nav justify-content-center flex-grow-1 pe-3">
                  <li className="nav-item">
                    <Link className="nav-link" to={"/"}>
                      Acceuil
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/Nosvoitures">
                      Nos voitures
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/Contact">
                      Contact us
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/addvoiteur">
                      About us
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/addvoiteur">
                      Add Voiteur
                    </Link>
                  </li>
                </ul>
              ) : (

                <div className="nav-mov">

                  <ul className="navbar-nav justify-content-center flex-grow-1 pe-3">
                    <li className="nav-item">
                      <Link className="nav-link" to={"/"}>
                        Acceuil
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/Nosvoitures">
                        Nos voitures
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/Contact">
                        Contact us
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/aboutUs">
                        About us
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/addvoiteur">
                        Add Voiteur
                      </Link>
                    </li>
                    <li style={{ marginTop: '10px',  marginLeft :"20px" , paddingLeft : "20px"}}>
                      <Link className="login-button btn-primary" to="/Login" >
                        Login
                      </Link>
                      <Link className="login-button btn-primary" to="/Register" style={{marginLeft : "10px"}}>
                        Register
                      </Link>
                    </li>
                  </ul>


                </div>
              )}
              {localStorage.getItem("user-info") ?
                <div className="nav-mov">
                  <Link onClick={logOut} className="login-button btn-primary" >
                    LogOut
                  </Link>
                </div> : null}

            </div>
          </div>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#offcanvasNavbar"
            aria-controls="offcanvasNavbar"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<Section />} />
        <Route path="/Nosvoitures" element={<Nosvoitures />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/aboutUs" element={<AboutUs />} />
        <Route path="/addvoiteur" element={<Addvoiteur />} />
      </Routes>
    </div>
  );
};

export default Header;
