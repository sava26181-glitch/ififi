var SSID = "M5stick";
var PASS = "12345678";
var URL = "https://sytem5.onrender.com/api/heartbeat";
var INTERVAL_MS = 3000;
var RETRY_MS = 5000;

var display = null;
var wifiMod = null;
var httpMod = null;

try { display = require("display"); } catch (e1) {}
try { wifiMod = require("wifi"); } catch (e2) {}
try { httpMod = require("http"); } catch (e3) {}

function showMsg(a, b, c) {
  try {
    if (display) {
      if (display.fill) {
        display.fill(0);
      }
      if (display.setTextColor) {
        display.setTextColor(65535);
      }
      if (display.setTextSize) {
        display.setTextSize(1);
      }
      if (display.drawText) {
        if (a) {
          display.drawText(String(a).slice(0, 22), 4, 8);
        }
        if (b) {
          display.drawText(String(b).slice(0, 22), 4, 24);
        }
        if (c) {
          display.drawText(String(c).slice(0, 22), 4, 40);
        }
      }
    }
  } catch (e4) {}
}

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
  } catch (e5) {
    showMsg("WIFI ERR", String(e5), "");
    return false;
  }

  var i = 0;
  while (i < 30) {
    try {
      if (wifiMod.isConnected) {
        if (wifiMod.isConnected()) {
          showMsg("WIFI OK", SSID, "");
          return true;
        }
      }
    } catch (e6) {}
    delay(500);
    i = i + 1;
  }

  showMsg("WIFI TIMEOUT", SSID, "");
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

  if (!res) {
    throw new Error("No http.post");
  }

  var code = "OK";
  if (res.status !== undefined) {
    code = res.status;
  }

  var txt = "";
  if (typeof res.body === "string") {
    txt = res.body;
  }

  showMsg("HB #" + n, "Code: " + code, txt.slice(0, 22));
}

var step = 0;
showMsg("START HB", SSID, URL.slice(8, 30));

while (true) {
  step = step + 1;

  if (!connectWifi()) {
    delay(RETRY_MS);
  } else {
    try {
      sendHb(step);
      delay(INTERVAL_MS);
    } catch (e7) {
      showMsg("ERR #" + step, String(e7), "");
      delay(RETRY_MS);
    }
  }
}