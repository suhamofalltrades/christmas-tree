export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name = "", message = "", website = "" } = req.body || {};

  // Honeypot: silently accept automated submissions without forwarding them.
  if (typeof website === "string" && website.trim()) {
    return res.status(200).json({ success: true });
  }

  if (
    typeof name !== "string" || name.length > 40 ||
    typeof message !== "string" || !message.trim() || message.length > 400
  ) {
    return res.status(400).json({ error: "Invalid submission" });
  }

  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) {
    console.error("DISCORD_WEBHOOK_URL is not configured");
    return res.status(500).json({ error: "Message service unavailable" });
  }

  try {
    const discordResponse = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        allowed_mentions: { parse: [] },
        embeds: [{
          title: "A Christmas note for Suham",
          description: message.trim(),
          color: 9109504,
          author: { name: name.trim() || "Anonymous" }
        }]
      })
    });

    if (!discordResponse.ok) {
      console.error("Discord webhook returned", discordResponse.status);
      return res.status(502).json({ error: "Message delivery failed" });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Discord webhook request failed", error);
    return res.status(502).json({ error: "Message delivery failed" });
  }
}
