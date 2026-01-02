import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { MyContext } from "../MyContext";

const LeaderBoard = () => {
  const [Learder, setLeader] = useState([]);
  const { Islog } = useContext(MyContext);

  useEffect(() => {
    const fetchLeaderBoard = async () => {
      try {
        const response = await axios.get('http://localhost:5000/leaderboard');

        if (response.status === 200) {
          setLeader(response.data.LeaderBoard);
        } else {
          console.error('Failed to fetch LeaderBoard data');
        }
      } catch (error) {
        console.log(error);
      }
    };

    fetchLeaderBoard();
  }, [Islog]);

  return (
    <div className="min-h-screen w-full bg-black flex justify-center  ">


      {Islog && (
        <div className="bg-gray-900 text-white p-6 rounded-xl shadow-lg w-[500px]">
          <h2 className="text-2xl font-bold mb-5 text-center text-green-400">
            Leaderboard
          </h2>

          <ul className="space-y-3">
            {Learder.map((user, index) => (
              <li key={index} className="bg-gray-800 p-3 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-green-400 font-semibold">{index + 1}.</span>
                  <span className="font-medium">{user.name}</span>
                  <span className="font-bold">{user.points}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

    </div>
  );
};

export default LeaderBoard;
