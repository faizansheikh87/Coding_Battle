const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const axios = require("axios");
const UserModel = require("./database/db.js");
const app = express();
const server = http.createServer(app);
const jwt = require("jsonwebtoken");

 
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

const rooms = {};
 
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
 
let waitingPlayerId = null;
let roomCount = 1;
function randomrNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const Problem = require("./database/Problems.js");
io.on("connection", (socket) => {
  console.log("✅ Player connected:", socket.id);

  socket.on("find_match", () => {
  if (!waitingPlayerId) {
    waitingPlayerId = socket.id;
    socket.emit("waiting", "⏳ Waiting for an opponent...");
    console.log(`🕹️ Player ${socket.id} is waiting...`);
  } 
  else if (waitingPlayerId !== socket.id) {

    const player1 = io.sockets.sockets.get(waitingPlayerId);
    const player2 = socket;
    const roomId = `room_${roomCount++}`;

    if (player1 && player2) {
      player1.join(roomId);
      player2.join(roomId);

      // 🔥 ROOM CREATE + SCORE INIT
      rooms[roomId] = {
        players: {
          [player1.id]: { score: 0 },
          [player2.id]: { score: 0 }
        }
      };

      io.to(roomId).emit("match_found", {
        roomId,
        players: [player1.id, player2.id],
      });

      console.log(
        `🎮 Match started in ${roomId} between ${player1.id} and ${player2.id}`
      );
    }

    waitingPlayerId = null;
  }
});
socket.on("update_score", ({ roomId, score }) => {
  if (rooms[roomId]?.players[socket.id]) {
    rooms[roomId].players[socket.id].score = score;
    console.log(`📊 Score Updated: ${socket.id} → ${score}`);
  }
});
socket.on("time_up", ({ roomId }) => {
  const room = rooms[roomId];
  if (!room) return;

  const ids = Object.keys(room.players);
  if (ids.length < 2) return; // safety

  const p1 = room.players[ids[0]];
  const p2 = room.players[ids[1]];

  let winner = null;

  if (p1.score > p2.score) {
    winner = ids[0];
  } else if (p2.score > p1.score) {
    winner = ids[1];
  } else {
    winner = "DRAW";
  }

  io.to(roomId).emit("match_result", {
    winner,
    scores: {
      [ids[0]]: p1.score,
      [ids[1]]: p2.score
    }
  });

  console.log(`🏆 Winner in ${roomId}:`, winner);
});




  socket.on("stop_matching", () => {
    if (waitingPlayerId === socket.id) {
      waitingPlayerId = null;
      socket.emit("stopped", "❌ You stopped searching for a match.");
      console.log(`🛑 Player ${socket.id} stopped waiting`);
    }
  });

  socket.on("code_change", ({ roomId, code }) => {
    socket.to(roomId).emit("update_code", code);
  });

  socket.on("submit_code", ({ roomId, player }) => {
    socket.to(roomId).emit("opponent_submitted", { player });
  });

  socket.on("disconnect", () => {
    console.log("❌ Player disconnected:", socket.id);
    if (waitingPlayerId === socket.id) {
      waitingPlayerId = null;
      console.log("🧹 Cleared waiting player due to disconnect");
    }
  });

socket.on("get_code", async () => {
    try {
      // Get total count of problems
      const totalProblems = await Problems.countDocuments();
      
      if (totalProblems === 0) {
        socket.emit("takecode", { error: "No problems available" });
        return;
      }
      
      // Generate random number between 1 and totalProblems
      const randomIndex = Math.floor(Math.random() * totalProblems) + 1;
      const response = await Problems.findOne({ ProblemId: randomIndex });

      if (response) {
        // Format the response to match frontend expectations
        socket.emit("takecode", { 
          problem: {
            problemId: response.ProblemId,
            title: response.title || "Reverse a String",
            difficulty: response.difficulty || "Easy",
            statement: response.statement || "Given a string s, return the reversed string.",
            inputFormat: response.inputFormat || "A string s.",
            outputFormat: response.outputFormat || "A reversed string.",
            constraints: response.constraints || "1 ≤ s.length ≤ 100000",
            examples: response.examples || [
              { input: "hello", output: "olleh", explanation: "Reverse each character." },
              { input: "faizan", output: "naziaf", explanation: "Reverse operation applied." }
            ]
          }
        });
        console.log(`✅ Sent problem: ${response.title} to ${socket.id}`);
      } else {
        socket.emit("takecode", { error: "Problem not found" });
      }

    } catch (err) {
      console.error("Database Error:", err);
      socket.emit("takecode", { error: "Database Error" });
    }
  });
 
});
app.post('getId', async (req,res)=>{
   const {roomId} = req.body;
   const room = rooms[roomId];
   if (room){
     res.status(200).json(room);
     console.log(room);

   }else{
     res.status(404).json({message:"Room not Found"});
   }
})
app.post("/compile", (req, res) => {
    // getting the required data from the request
    let code = req.body.code;
    let language = req.body.language;
    let input = req.body.input;

    let languageMap = {
        "c": { language: "c", version: "10.2.0" },
        "cpp": { language: "c++", version: "10.2.0" },
        "python": { language: "python", version: "3.10.0" },
        "java": { language: "java", version: "15.0.2" }
    };

    if (!languageMap[language]) {
        return res.status(400).send({ error: "Unsupported language" });
    }

    let data = {
        "language": languageMap[language].language,
        "version": languageMap[language].version,
        "files": [
            {
                "name": "main",
                "content": code
            }
        ],
        "stdin": input
    };

    let config = {
        method: 'post',
        url: 'https://emkc.org/api/v2/piston/execute',
        headers: {
            'Content-Type': 'application/json'
        },
        data: data
    };

    // calling the code compilation API
    axios(config)
        .then((response) => {
            res.json(response.data.run);  // Send the run object directly
            console.log(response.data);
        }).catch((error) => {
            console.log(error);
            res.status(500).send({ error: "Something went wrong" });
        });
});

  

app.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const existingUser = await UserModel.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists!" });
    }

    const bcrypt = require("bcrypt");
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new UserModel({
      name,
      email,
      password: hashedPassword, // correct field
    });

    await newUser.save();

    res.status(200).json({ message: "User registered successfully" });

  } catch (err) {
    res.status(500).json({message:  `server error ${err}` });
  }
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await UserModel.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User does not exist" });
    }

    const bcrypt = require("bcrypt");
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // 👉 Token Generate
    const token = jwt.sign(
      { id: user._id, email: user.email }, // payload
      "FAIZAN_SECRET_KEY",                // secret key
      { expiresIn: "2h" }                 // expire time
    );

    res.status(200).json({
      message: "Login successful",
      username: user.name,
      token: token,
    });

  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Token Missing" });
  }

  try {
    const decoded = jwt.verify(token, "FAIZAN_SECRET_KEY");
    req.user = decoded;  // user ki info aajayegi
    next();

  } catch (err) {
    return res.status(403).json({ message: "Invalid Token" });
  }
}
app.post("/verification", authMiddleware, (req, res) => {
  res.status(200).json({
    message: "User Data Accessed!",
    user: req.user,
  });
});

app.get('/leaderboard', async (req, res)=>{
  try{
    const Leader = await UserModel.find({});
    if (Leader){
      return res.status(200).json({LeaderBoard:Leader})
    }
    else{
      return res.status(404).json({message:"No data found"});
    }
  }catch(err){
    return res.status(500).json({message:"Server Error"})
  }
});

 
app.post("/problem", async (req, res) => {
  try {
    const a = req.body;  // Direct number
    console.log(a.problemId)
    const result = await Problem.findOne({ problemId: a.problemId });
   
    if (result) {
      return res.status(200).json({ pro: result });
    } else {
      return res.status(400).json({ message: "Problem not found" });
    }

  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

 
// --------------------------------------
// 🚀 Start Server
// --------------------------------------
server.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});
