const https = require("https");
const http  = require("http");
const url   = require("url");

const PORT = process.env.PORT || 3001;
const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY || "";

// ── CORS headers ──────────────────────────────────────────────────────────────
function cors(res) {
  res.setHeader("Access-Control-Allow-Origin",  "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,X-MBX-APIKEY");
}

// ── Proxy helper ──────────────────────────────────────────────────────────────
function proxy(req, res, targetUrl, extraHeaders) {
  const parsed = url.parse(targetUrl);
  const options = {
    hostname: parsed.hostname,
    path:     parsed.path,
    method:   req.method,
    headers:  { "Content-Type": "application/json", ...extraHeaders },
  };
  const proto = parsed.protocol === "https:" ? https : http;
  const preq  = proto.request(options, pres => {
    res.writeHead(pres.statusCode, { "Content-Type": "application/json" });
    pres.pipe(res);
  });
  preq.on("error", e => {
    res.writeHead(500);
    res.end(JSON.stringify({ error: e.message }));
  });
  if (req.method === "POST") {
    req.pipe(preq);
  } else {
    preq.end();
  }
}

// ── Server ────────────────────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  cors(res);
  if (req.method === "OPTIONS") { res.writeHead(200); res.end(); return; }

  const parsed  = url.parse(req.url, true);
  const path    = parsed.pathname;
  const qs      = parsed.search || "";

  // ── /api/claude ──────────────────────────────────────────────────────────
  if (path === "/api/claude" && req.method === "POST") {
    const options = {
      hostname: "api.anthropic.com",
      path:     "/v1/messages",
      method:   "POST",
      headers:  {
        "Content-Type":    "application/json",
        "x-api-key":       ANTHROPIC_KEY,
        "anthropic-version": "2023-06-01",
      },
    };
    const preq = https.request(options, pres => {
      res.writeHead(pres.statusCode, { "Content-Type": "application/json" });
      pres.pipe(res);
    });
    preq.on("error", e => { res.writeHead(500); res.end(JSON.stringify({ error: e.message })); });
    req.pipe(preq);
    return;
  }

  // ── /api/binance ─────────────────────────────────────────────────────────
  if (path.startsWith("/api/binance")) {
    const endpoint  = parsed.query.endpoint  || "";
    const testnet   = parsed.query.testnet   === "true";
    const apiKeyHdr = req.headers["x-mbx-apikey"] || "";

    // Build query string without our custom params
    const params = { ...parsed.query };
    delete params.endpoint;
    delete params.testnet;
    const paramStr = new URLSearchParams(params).toString();

    const base      = testnet
      ? "https://testnet.binance.vision/api/v3"
      : "https://api.binance.com/api/v3";
    const targetUrl = base + endpoint + (paramStr ? "?" + paramStr : "");
    const headers   = apiKeyHdr ? { "X-MBX-APIKEY": apiKeyHdr } : {};
    proxy(req, res, targetUrl, headers);
    return;
  }

  // ── /health ──────────────────────────────────────────────────────────────
  if (path === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", time: new Date().toISOString() }));
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(PORT, () => {
  console.log("Nexus 180 Backend corriendo en puerto " + PORT);
});
