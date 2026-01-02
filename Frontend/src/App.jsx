import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { MyContext } from "./MyContext";
import Home from "./components/home.jsx";
import { Routes, Route, useNavigate } from "react-router-dom";
import CodeCompiler from "./components/CodeCompiler";
import HandleProfile from "./components/HandleProfile";
import LeaderBoard from "./components/LeaderBoard.jsx";
import Works from  "./components/Works.jsx";
import Results from "./components/Results.jsx";


const App = () => {
  const [Islog, setIslog] = useState(false);
  const [socket, setSocket] = useState(null);
  const Navigate = useNavigate();
  const [Matched, setMatched] = useState(false);
  const [roomId, setRoomId] = useState(null);
  const [points, setPoints] = useState({});
  const [Winner, setWinner] = useState(false);

  useEffect(() => {
    // ✅ Connect to backend (ensure backend runs on port 5000)
    const newSocket = io("http://localhost:5000", {
      transports: ["websocket"], // ensures stable connection
      reconnectionAttempts: 5,   // retry few times if failed
      timeout: 10000,            // wait max 10s
    });

    setSocket(newSocket);

    // ✅ Connection events
    newSocket.on("connect", () => {
      console.log("✅ Connected to server:", newSocket.id);
    });

    newSocket.on("connect_error", (err) => {
      console.error("❌ Connection error:", err.message);
    });

    newSocket.on("disconnect", (reason) => {
      console.warn("⚠️ Disconnected:", reason);
    });

    // ✅ Game events (these must be outside disconnect)
    newSocket.on("waiting", (msg) => {
      console.log(msg);
      alert(msg);
    });

    newSocket.on("match_found", (data) => {
      console.log("🎯 Match Found:", data);
      alert(`Match found! Room ID: ${data.roomId}`);
      setRoomId(data.roomId);
      setMatched(true);
      Navigate("/compiler");
    });

    // ✅ Cleanup on unmount
    return () => {
      newSocket.disconnect();
      console.log("🔌 Socket disconnected.");
    };
  }, []);

  // ✅ When user clicks "Find Match"
  const handleMatch = () => {
    if (socket && socket.connected) {
      socket.emit("find_match");
      console.log("🔍 Finding match...");
    } else {
      console.warn("⚠️ Socket not connected yet!");
    }
  };

  return (
    <MyContext.Provider value={{ Islog, setIslog, socket, Matched, setMatched, roomId, Winner, setWinner, points, setPoints }}>
      <Routes>
        <Route path="/" element={<Home onMatch={handleMatch} socket= {socket} />} />
        <Route path="/compiler" element={<CodeCompiler />} />
        <Route path="/login" element = {<HandleProfile/>}/>
        <Route path="/leaderboard" element = {< LeaderBoard/>}/>
        <Route path="/works" element = {<Works/>}/>
        <Route path="/results" element={<Results />} />

      </Routes>
    </MyContext.Provider>
  );
};

export default App;
