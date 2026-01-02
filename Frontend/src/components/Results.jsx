import React, { useContext, useEffect, useState } from "react"
import { MyContext } from "../MyContext"

const Results = () => {
  const { socket, Winner, points } = useContext(MyContext)

  const [myScore, setMyScore] = useState(0)
  const [opScore, setOpScore] = useState(0)

  if (!socket || !points) {
    return <div className="text-white text-center mt-20">Loading...</div>
  }

  useEffect(() => {
    Object.entries(points).forEach(([id, score]) => {
      if (id === socket.id) setMyScore(score)
      else setOpScore(score)
    })
  }, [points, socket])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black text-white">

      <div className="w-[90%] max-w-3xl rounded-2xl border border-white/10 bg-black/60 backdrop-blur-xl shadow-2xl p-8">

        {/* 🔥 RESULT TITLE */}
        <h1
          className={`text-center text-6xl font-extrabold tracking-widest mb-10
          ${Winner ? "text-yellow-400 drop-shadow-[0_0_25px_gold]" : "text-red-500 drop-shadow-[0_0_25px_red]"}`}
        >
          {Winner ? "VICTORY" : "DEFEAT"}
        </h1>

        {/* ⚔️ SCOREBOARD */}
        <div className="grid grid-cols-3 items-center text-center">

          {/* YOU */}
          <div>
            <p className="text-lg text-gray-400 mb-2">YOU</p>
            <p className="text-5xl font-bold text-green-400">{myScore}</p>
          </div>

          {/* VS */}
          <div className="text-3xl font-bold text-gray-500">VS</div>

          {/* OPPONENT */}
          <div>
            <p className="text-lg text-gray-400 mb-2">OPPONENT</p>
            <p className="text-5xl font-bold text-red-400">{opScore}</p>
          </div>

        </div>

        {/* 🔁 ACTION BUTTONS */}
        <div className="mt-12 flex justify-center gap-6">
          <button className="px-6 py-3 rounded-xl bg-green-600 hover:bg-green-700 transition font-semibold">
            Play Again
          </button>
          <button className="px-6 py-3 rounded-xl bg-gray-700 hover:bg-gray-800 transition font-semibold">
            Exit
          </button>
        </div>

      </div>
    </div>
  )
}

export default Results
