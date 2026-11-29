// Vercel serverless function: customer order -> manager's Telegram
// Env vars needed on Vercel:
//   TELEGRAM_BOT_TOKEN   token from @BotFather
//   TELEGRAM_CHAT_ID     manager's chat id (several allowed, comma separated)

const clean = (s, max) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function send(text, res, token, chatIds) {
  try {
    const ids = chatIds.split(",").map(n => n.trim()).filter(Boolean);
    const results = await Promise.all(ids.map(async chat_id => {
      const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id, text, parse_mode: "HTML" })
      });
      if (!r.ok) console.error("Telegram error", await r.text());
      return r.ok;
    }));
    if (!results.some(Boolean)) return res.status(502).json({ error: "Telegram send failed" });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = process.env;
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    return res.status(500).json({ error: "Server not configured" });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const items = Array.isArray(body.items) ? body.items.slice(0, 60) : [];
  if (body.type === "waiter" && body.table) {
    return send(`🔔 <b>Table ${esc(clean(body.table, 10))}</b> ko waiter chahiye`, res, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID);
  }
  if (!body.table || !items.length) return res.status(400).json({ error: "Empty order" });

  const table = clean(body.table, 10);
  const lines = items.map(i => {
    const qty = Number(i.qty) || 1;
    const price = Number(i.price) || 0;
    const choice = i.choice ? ` (${esc(clean(i.choice, 30))})` : "";
    return `${qty} x ${esc(clean(i.name, 60))}${choice} - Rs. ${(qty * price).toLocaleString("en-US")}`;
  }).join("\n");
  const total = (Number(body.total) || 0).toLocaleString("en-US");
  const note = clean(body.note, 200);

  const text =
    `🍽️ <b>NEW ORDER${body.no ? " #" + esc(clean(body.no, 6)) : ""}</b>\n🪑 <b>Table ${esc(table)}</b>\n──────────────\n${lines}\n──────────────\n` +
    `<b>Total: Rs. ${total}</b>` + (note ? `\n📝 ${esc(note)}` : "");

  return send(text, res, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID);
};
