module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-magnific-api-key");

  if (req.method === "OPTIONS") return res.status(200).end();

  const apiKey = req.headers["x-magnific-api-key"];
  if (!apiKey) return res.status(401).json({ error: "API key tidak boleh kosong" });

  const segments = req.query.path;
  if (!segments) return res.status(400).json({ error: "Missing path" });

  const pathStr = Array.isArray(segments) ? segments.join("/") : segments;
  const targetUrl = "https://api.magnific.com/v1/ai/" + pathStr;

  try {
    const options = {
      method: req.method,
      headers: {
        "Content-Type": "application/json",
        "x-magnific-api-key": apiKey,
      },
    };

    if (req.method === "POST" && req.body) {
      options.body = JSON.stringify(req.body);
    }

    const upstream = await fetch(targetUrl, options);
    const text = await upstream.text();

    res.setHeader("Content-Type", "application/json");

    try {
      const json = JSON.parse(text);
      return res.status(upstream.status).json(json);
    } catch {
      return res.status(upstream.status).json({
        error: "Non-JSON response from Magnific",
        raw: text.substring(0, 500),
        status: upstream.status,
      });
    }
  } catch (err) {
    return res.status(500).json({ error: "Proxy error: " + err.message });
  }
};

module.exports.config = { maxDuration: 120 };
