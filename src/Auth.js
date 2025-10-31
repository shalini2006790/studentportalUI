import React, { useState } from "react";
const API_URL = "http://localhost:8000";

function Auth({ setUser }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user"); 
  
  const handleSubmit = async () => {
    if (!username || !password) {
      alert("Fill all fields");
      return;
    }

    const url = isRegister ? `${API_URL}/register` : `${API_URL}/login`;

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: isRegister
          ? JSON.stringify({ username, password, role })
          : JSON.stringify({ username, password })      
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.detail || "Error");

      alert(data.message);
      if (!isRegister) {
        setUser({
          username: data.username || username,
          role: data.role || "user"
        });
      }
      setUsername("");
      setPassword("");
      setRole("user");

    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>{isRegister ? "Register" : "Login"}</h2>

      <input
        placeholder="Username"
        value={username}
        onChange={e => setUsername(e.target.value)}
      /><br /><br />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
      /><br /><br />

      {isRegister && (
        <>
          <select value={role} onChange={e => setRole(e.target.value)}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select><br /><br />
        </>
      )}

      <button onClick={handleSubmit}>{isRegister ? "Register" : "Login"}</button><br /><br />

      <button onClick={() => setIsRegister(!isRegister)}>
        {isRegister
          ? "Already have an account? Login"
          : "Don't have an account? Register"}
      </button>
    </div>
  );
}

export default Auth;