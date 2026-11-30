var SSID = "M5stick";
var PASS = "12345678";
var URL = "https://sytem5.onrender.com/api/heartbeat";
var INTERVAL_MS = 3000;
var RETRY_MS = 5000;

var display = null;
var wifiMod = null;
var httpMod = null;

try { display = require("display"); } catch (e) {}
try { wifiMod = require("wifi"); } catch (e) {}
try { httpMod = require("http"); } catch (e) {}

function showMsg(a, b, c) {
  try {
    if (typeof console !== "undefined" && console.log) {
      console.log(String(a || "") + " | " + String(b || "") + " | " + String(c || ""));
    }
  } catch (e) {}

  if (!display) return;
  try {
    if (display.fill) display.fill(0);
    if (display.setTextColor) display.setTextColor(65535);
    if (display.setTextSize) display.setTextSize(1);
    if (display.drawText) {
      if (a) display.drawText(String(a).slice(0, 22), 4, 8);
      if (b) display.drawText(String(b).slice(0, 22), 4, 24);
      if (c) display.drawText(String(c).slice(0, 22), 4, 40);
    }
  } catch (e) {}
}

function connectWifi() {
  if (!wifiMod) return true;
  try {
    if (wifiMod.isConnected && wifiMod.isConnected()) return true;
    if (wifiMod.connect) wifiMod.connect(SSID, PASS);
    else if (wifiMod.begin) wifiMod.begin(SSID, PASS);
  } catch (e) {
    showMsg("WIFI ERR", String(e), "");
    return false;
  }

  for (var i = 0; i < 30; i++) {
    try {
      if (wifiMod.isConnected && wifiMod.isConnected()) {
        showMsg("WIFI OK", SSID, "");
        return true;
      }
    } catch (e) {}
    delay(500);
  }

  showMsg("WIFI TIMEOUT", SSID, "");
  return false;
}

function sendHb(n) {
  var body = JSON.stringify({ device: "M5StickC", n: n });
  var res = null;

  if (httpMod && httpMod.post) {
    res = httpMod.post(URL, body, { "Content-Type": "application/json" });
  } else if (typeof http !== "undefined" && http && http.post) {
    res = http.post(URL, body, { "Content-Type": "application/json" });
  } else {
    throw new Error("No http.post");
  }

  var code = (res && res.status !== undefined) ? res.status : "OK";
  var txt = (res && typeof res.body === "string") ? res.body : "";
  showMsg("HB #" + n, "Code: " + code, txt.slice(0, 22));
}

var step = 0;
showMsg("START HB", SSID, URL.slice(8, 30));

while (true) {
  step = step + 1;
  if (!connectWifi()) {
    delay(RETRY_MS);
    continue;
  }
  try {
    sendHb(step);
    if (typeof gc === "function") gc();
    delay(INTERVAL_MS);
  } catch (err) {
    showMsg("ERR #" + step, String(err), "");
    if (typeof gc === "function") gc();
    delay(RETRY_MS);
  }
}