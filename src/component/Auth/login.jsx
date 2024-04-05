import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
const Login = () => {
  const [email, setEmail] = useState()
  const [password, setPassword] = useState()
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem('user-info')) {
      navigate('/');
    }
  }, []);
  async function login() {
    console.warn(email, password);
    let item = { email, password }
    let result = await fetch("http://127.0.0.1:8000/api/login", {
      method: 'POST',
      header: {
        "Content-Type": "application/json",
        "Accept": 'application/json'
      },
      body: JSON.stringify(item)
    });
    result = await result.json()
    localStorage.setItem('user-info', JSON.stringify(result))
    navigate('/');
  }
  return (
    <div style={{ marginTop: '80px' }} className="container">
      <div className="signin-container">
        <div className="signin-header">
          <h2>Welcome Back!</h2>
        </div>
        <div className="form-group">
          <input type="email" id="email" onChange={(e) => setEmail(e.target.value)} name="email" required="" />
          <label htmlFor="email">Email</label>
        </div>
        <div className="form-group">
          <input type="password" id="password" onChange={(e) => setPassword(e.target.value)} name="password" required="" />
          <label htmlFor="password">Password</label>
        </div>
        <button onClick={login} type="submit">Login</button>
      </div>
    </div>

  );
}

export default Login;
