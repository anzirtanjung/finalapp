const { put } = require("@vercel/blob");

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-filename, x-filetype");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const raw = req.headers["x-filename"] || ("upload_" + Date.now());
    const filename = raw.replace(/[^a-zA-Z0-9._-]/g, "_");
    const contentType = req.headers["x-filetype"] || "application/octet-stream";

    const blob = await put(filename, req, {
      access: "public",
      contentType,
    });

    return res.status(200).json({ url: blob.url });
  } catch (err) {
    console.error("Upload error:", err);
    return res.status(500).json({ error: "Upload failed: " + err.message });
  }
};

module.exports.config = {
  api: { bodyParser: false },
  maxDuration: 60,
};
