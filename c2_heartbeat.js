var SSID = "M5stick";
var PASS = "12345678";
var URL = "https://sytem5.onrender.com/api/heartbeat";
var INTERVAL_MS = 3000;
var RETRY_MS = 5000;

var wifiMod = null;
var httpMod = null;

try { wifiMod = require("wifi"); } catch (e1) {}
try { httpMod = require("http"); } catch (e2) {}

function connectWifi() {
  if (!wifiMod) {
    return true;
  }
  try {
    if (wifiMod.isConnected) {
      if (wifiMod.isConnected()) {
        return true;
      }
    }
    if (wifiMod.connect) {
      wifiMod.connect(SSID, PASS);
    } else if (wifiMod.begin) {
      wifiMod.begin(SSID, PASS);
    }
  } catch (e3) {
    return false;
  }

  var i = 0;
  while (i < 30) {
    try {
      if (wifiMod.isConnected) {
        if (wifiMod.isConnected()) {
          return true;
        }
      }
    } catch (e4) {}
    delay(500);
    i = i + 1;
  }
  return false;
}

function sendHb(n) {
  var body = JSON.stringify({ device: "M5StickC", n: n });
  var res = null;

  if (httpMod) {
    if (httpMod.post) {
      res = httpMod.post(URL, body, { "Content-Type": "application/json" });
    }
  }
  return res;
}

var step = 0;
while (true) {
  step = step + 1;
  if (!connectWifi()) {
    delay(RETRY_MS);
  } else {
    try {
      sendHb(step);
      delay(INTERVAL_MS);
    } catch (e5) {
      delay(RETRY_MS);
    }
  }
}