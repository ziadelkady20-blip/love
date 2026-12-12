const { createHmac } = require("node:crypto");
const { neon } = require("@neondatabase/serverless");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "الطريقة دي مش متاحة." });
  }

  const databaseUrl = process.env.DATABASE_URL;
  const rateLimitSecret = process.env.RATE_LIMIT_SECRET;
  if (!databaseUrl || !rateLimitSecret) {
    return res.status(503).json({ error: "المفاجأة مش جاهزة دلوقتي، جربي بعد شوية." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const password = typeof body?.password === "string" ? body.password.trim() : "";
  if (!password || password.length > 64) {
    return res.status(400).json({ error: "اكتبي التاريخ الأول يا بسنت ❤️" });
  }

  const forwardedFor = req.headers["x-forwarded-for"];
  const clientIp =
    (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor)?.split(",")[0]?.trim() ||
    req.socket?.remoteAddress || "unknown";
  const ipHash = createHmac("sha256", rateLimitSecret).update(clientIp).digest("hex");

  try {
    const sql = neon(databaseUrl);
    const rateRows = await sql`
      INSERT INTO unlock_attempts (ip_hash, attempts, window_started_at)
      VALUES (${ipHash}, 1, now())
      ON CONFLICT (ip_hash) DO UPDATE SET
        attempts = CASE WHEN unlock_attempts.window_started_at < now() - interval '10 minutes'
          THEN 1 ELSE unlock_attempts.attempts + 1 END,
        window_started_at = CASE WHEN unlock_attempts.window_started_at < now() - interval '10 minutes'
          THEN now() ELSE unlock_attempts.window_started_at END
      RETURNING attempts
    `;
    if (Number(rateRows[0]?.attempts ?? 1) > 8) {
      return res.status(429).json({ error: "استني شوية وجربي تاني يا بسنت ❤️" });
    }

    const rows = await sql`
      SELECT sender_name, recipient_name, nickname, message
      FROM love_site_config
      WHERE id = 1 AND password_hash = crypt(${password}, password_hash)
      LIMIT 1
    `;
    if (!rows.length) {
      return res.status(401).json({ error: "مش ده التاريخ يا يبسبوستي، جربي تاني 💗" });
    }

    await sql`DELETE FROM unlock_attempts WHERE ip_hash = ${ipHash}`;
    const config = rows[0];
    return res.status(200).json({
      senderName: config.sender_name,
      recipientName: config.recipient_name,
      nickname: config.nickname,
      message: config.message
    });
  } catch (error) {
    console.error("Love letter unlock failed:", error);
    return res.status(500).json({ error: "حصلت مشكلة بسيطة، جربي تاني بعد لحظة." });
  }
};