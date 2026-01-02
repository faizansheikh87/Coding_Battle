import React, { useEffect, useRef, useState } from "react";
import photo1 from "../assets/images/Gemini_Generated_Image_amapygamapygamap.png";
import Navbar from "./Navbar";

const Home = ({ onMatch, socket }) => {
  const [match, setMatch] = useState(false);
  const [counting, setCounting] =  useState(0);
  const intervalRef = useRef(null); // store interval id
 
  const handleStopMatching = () => {
    
      socket.emit("stop_matching");
      console.log("🛑 Match stopped, event emitted to backend");
    
  }; // ← ye closing brace missing thi

  const handleClick = () => {
    if (!match) {
      onMatch();
      setMatch(true);
    } else {
      handleStopMatching();
      setMatch(false);
      
    }
  };

  // ✅ Run timer only when match = true
  useEffect(() => {
    if (match) {
      intervalRef.current = setInterval(() => {
        setCounting((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
      setCounting(0);
    }

    // cleanup on unmount
    return () => clearInterval(intervalRef.current);
  }, [match]);

  return (
    <div className="relative h-screen w-full">
      <img src={photo1} alt="background" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/50"></div>

      <div className="absolute top-0 left-0 w-full z-20">
        <Navbar />
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
        <button
          onClick={handleClick}
          className="bg-black/70 border-2 border-green-500 text-white font-semibold cursor-pointer rounded-3xl w-52 h-14 text-xl hover:bg-green-600 hover:scale-105 transition"
        >
          {match ? `Matching... ${counting}s` : "Find Match"}
        </button>
      </div>
    </div>
  );
};

export default Home;
