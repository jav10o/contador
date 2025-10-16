import express from "express";
import http from "http";
import { Server } from "socket.io";
import { WebcastPushConnection } from "tiktok-live-connector";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

let timer = 180;
let ranking = [];
let interval;
let isRunning = false;
let extraTime = false;

app.use(express.static("public"));

io.on("connection", (socket) => {
  socket.emit("update", { timer, ranking, isRunning });
});

async function connectTikTok() {
  const tiktok = new WebcastPushConnection("waaapidxt");
  try {
    await tiktok.connect();
    console.log("✅ Conectado a TikTok LIVE de waaapidxt");

    tiktok.on("gift", (data) => {
      const name = data.uniqueId;
      const coins = data.giftDiamondCount;
      const existing = ranking.find((u) => u.name === name);

      if (existing) existing.coins += coins;
      else ranking.push({ name, coins });

      ranking.sort((a, b) => b.coins - a.coins);
      io.emit("update", { timer, ranking });
    });
  } catch (err) {
    console.error("❌ Error conectando a TikTok:", err);
  }
}
connectTikTok();

function startTimer() {
  if (isRunning) return;
  isRunning = true;
  timer = 180;
  extraTime = false;

  interval = setInterval(() => {
    timer--;

    if (timer === 0 && !extraTime) {
      timer = 15;
      extraTime = true;
      io.emit("extra", true);
    } else if (timer === 0 && extraTime) {
      clearInterval(interval);
      isRunning = false;
      io.emit("end", ranking[0] || { name: "Sin donaciones", coins: 0 });
      return;
    }

    io.emit("update", { timer, ranking });
  }, 1000);
}

function stopTimer() {
  clearInterval(interval);
  isRunning = false;
  io.emit("stopped", true);
}

app.get("/start", (req, res) => {
  startTimer();
  res.send("⏱ Temporizador iniciado");
});

app.get("/stop", (req, res) => {
  stopTimer();
  res.send("🛑 Temporizador detenido");
});

app.get("/reset", (req, res) => {
  stopTimer();
  timer = 180;
  ranking = [];
  extraTime = false;
  io.emit("update", { timer, ranking });
  res.send("🔄 Temporizador reiniciado");
});

server.listen(3000, () =>
  console.log("🟢 Servidor corriendo en http://localhost:3000")
);
