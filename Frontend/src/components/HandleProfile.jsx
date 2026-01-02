import React, { useState, useContext } from "react";
import { MyContext } from "../MyContext";
import axios from "axios";
import {useNavigate}   from "react-router-dom";
export default function HandleProfile() {
  const { Islog, setIslog } = useContext(MyContext);

  const [isLogin, setIsLogin] = useState(true);
  const navigate =  useNavigate();
  // INPUT STATES
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // ---------------- LOGIN FUNCTION ----------------
  const handlelogin = async (e) => {
    e.preventDefault();

    const data = { email, password };

    try {
      const res = await axios.post("http://localhost:5000/login", data);

      if (res.status === 200) {
        setIslog(true);
        navigate("/")
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("username", res.data.username);

        alert("Login Successful");
      } else {
        alert("Login Failed");
      }
    } catch (err) {
      console.log(err);
      alert("Server Error");
    }
  };

  // ---------------- SIGNUP FUNCTION ----------------
  const handlesignup = async (e) => {
    e.preventDefault();

    const data = { name, email, password };

    try {
      const res = await axios.post("http://localhost:5000/signup", data);

      if (res.status === 200) {
        alert("Signup Successful");
        setIsLogin(true); // signup ke baad login page dikhaye
      } else {
        alert("Signup Failed");
      }
    } catch (err) {
      console.log(err);
      alert("Server Error");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="w-full max-w-md p-8 rounded-2xl shadow-xl bg-zinc-900 border border-green-500">

        <h2 className="text-3xl font-bold text-green-400 text-center mb-6">
          {isLogin ? "Login" : "Create Account"}
        </h2>

        <form className="space-y-4" onSubmit={isLogin ? handlelogin : handlesignup}>

          {!isLogin && (
            <input
              type="text"
              placeholder="Full Name"
              className="w-full p-3 rounded-xl bg-black border border-green-500 text-green-400 focus:outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}

          <input
            type="email"
            placeholder="Email"
            className="w-full p-3 rounded-xl bg-black border border-green-500 text-green-400 focus:outline-none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full p-3 rounded-xl bg-black border border-green-500 text-green-400 focus:outline-none"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {!isLogin && (
            <input
              type="password"
              placeholder="Confirm Password"
              className="w-full p-3 rounded-xl bg-black border border-green-500 text-green-400 focus:outline-none"
            />
          )}

          <button
            type="submit"
            className="w-full py-3 mt-2 bg-green-500 text-black font-bold text-lg rounded-xl hover:bg-green-400 transition"
          >
            {isLogin ? "Login" : "Sign Up"}
          </button>
        </form>

        <p className="text-center text-green-300 mt-6">
          {isLogin ? "Don't have an account?" : "Already registered?"}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="ml-2 text-green-400 font-bold hover:underline"
          >
            {isLogin ? "Sign Up" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
}
