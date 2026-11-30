const CONFIG = {
  ssid: "M5stick",
  password: "12345678",
  endpoint: "https://sytem5.onrender.com/api/heartbeat",
  deviceName: "M5StickC",
  intervalMs: 3000,
  retryDelayMs: 5000
};

// В Bruce модули обычно подключаются через require("...")
// Проверь точные имена и методы под свою сборку по документации Bruce Wiki
const display = require("display");
const device = require("device");

function drawStatus(title, line1, line2) {
  if (!display || typeof display.fill !== "function") return;
  try {
    display.fill(0); // 0 / BLACK в зависимости от API экрана
    if (typeof display.setTextColor === "function") {
      display.setTextColor(0xFFFF);
    }
    if (typeof display.setTextSize === "function") {
      display.setTextSize(1);
    }
    if (typeof display.drawText === "function") {
      display.drawText(title || "", 4, 8);
      display.drawText(line1 || "", 4, 24);
      display.drawText(line2 || "", 4, 40);
    }
  } catch (err) {
    console.log("Display error: " + err);
  }
}

function getBoardInfo() {
  try {
    if (device && typeof device.getBoard === "function") {
      return String(device.getBoard());
    }
  } catch (e) {}
  return CONFIG.deviceName;
}

function buildPayload(board) {
  return JSON.stringify({
    device: board,
    ssid: CONFIG.ssid,
    ts: Date.now()
  });
}

function sendHeartbeat(board) {
  const payload = buildPayload(board);

  // В разных версиях Bruce HTTP/Wi-Fi может быть вынесен в отдельный модуль или отсутствовать.
  // Если в твоей сборке есть http-модуль, подключи его через require("http") и вызови здесь.
  if (typeof http === "undefined" || typeof http.post !== "function") {
    throw new Error("http.post unavailable in this Bruce build");
  }

  const response = http.post(CONFIG.endpoint, payload, {
    "Content-Type": "application/json"
  });

  return response;
}

function runLoop() {
  const board = getBoardInfo();
  console.log("Starting script on board: " + board);
  drawStatus("BRUCE C2", "Board: " + board, "WiFi: " + CONFIG.ssid);

  let attempt = 0;

  while (true) {
    attempt++;
    try {
      const res = sendHeartbeat(board);
      const statusCode = res && typeof res.status !== "undefined" ? res.status : "OK";
      const bodyText = res && typeof res.body === "string" ? res.body.slice(0, 64) : "";

      console.log("[" + attempt + "] HB status=" + statusCode + " body=" + bodyText);
      drawStatus("HB #" + attempt, "Status: " + statusCode, bodyText);

      if (typeof gc === "function") {
        gc();
      }
      delay(CONFIG.intervalMs);
    } catch (err) {
      const msg = String(err);
      console.log("[" + attempt + "] HB error: " + msg);
      drawStatus("HB ERR #" + attempt, msg.slice(0, 22), "Retry in " + (CONFIG.retryDelayMs / 1000) + "s");

      if (typeof gc === "function") {
        gc();
      }
      delay(CONFIG.retryDelayMs);
    }
  }
}

runLoop();