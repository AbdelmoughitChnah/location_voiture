// import axios from "axios";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Register = () => {
  const navigate = useNavigate();

  useEffect(() => {
      if(localStorage.getItem('user-info')) {
          navigate('/login');
      }
  }, []);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function signUp() {
      let item = { name, email, password };
      let result = await fetch("http://127.0.0.1:8000/api/register", {
          method: 'POST',
          body: JSON.stringify(item),
          headers: {
              "Content-Type": 'application/json',
              "Accept": 'application/json'
          }
      });
      result = await result.json();
      console.warn("result :", result);
      localStorage.setItem('user-info', JSON.stringify(result));
      navigate('/login');
  }
  
  return (
    <div style={{ marginTop: "80px" }} className="container">
      <div className="signup-container">
        <div className="signup-header">
          <h2>Sign up</h2>
        </div>
        <div className="signup-form">
          <div className="form-group">
            <input
              type="text"
              onChange={e => setName(e.target.value)}
              value={name}
              id="username"
              name="username"
              required=""
            />
            {/* <span>{error_list.name}</span> */}
            <label htmlFor="username">Username</label>
          </div>
          <div className="form-group">
            <input
              type="email"
              onChange={e => setEmail(e.target.value)}
              value={email}
              id="email"
              name="email"
              required=""
            />
            {/* <span>{error_list.email}</span> */}
            <label htmlFor="email">Email</label>
          </div>
          <div className="form-group">
            <input
              type="password"
              onChange={e => setPassword(e.target.value)}
              value={password}
              id="password"
              name="password"
              required=""
            />
            {/* <span>{error_list.password}</span> */}
            <label htmlFor="password">Password</label>
          </div>
          <button onClick={signUp} type="button">Register</button>
        </div>
      </div>
    </div>
  );
};

export default Register;
