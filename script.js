const socket = io();
const timerEl = document.getElementById("timer");
const rankingList = document.getElementById("ranking-list");
const winnerEl = document.getElementById("winner");
const startBtn = document.getElementById("start");
const stopBtn = document.getElementById("stop");

socket.on("update", (data) => {
  timerEl.textContent = data.timer;
  rankingList.innerHTML = "";
  data.ranking.slice(0, 4).forEach((u, i) => {
    rankingList.innerHTML += `<li>#${i + 1} ${u.name} - 💎 ${u.coins}</li>`;
  });
});

socket.on("extra", () => {
  timerEl.classList.add("extra");
});

socket.on("end", (winner) => {
  timerEl.textContent = "⏰ 0";
  timerEl.classList.remove("extra");
  winnerEl.textContent = `🏅 GANADOR: ${winner.name} con ${winner.coins} 💎`;
});

socket.on("stopped", () => {
  winnerEl.textContent = "🛑 Temporizador detenido.";
  timerEl.classList.remove("extra");
});

startBtn.onclick = () => fetch("/start");
stopBtn.onclick = () => fetch("/stop");
