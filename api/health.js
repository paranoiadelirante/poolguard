export default function handler(req, res) {
  res.status(200).json({
    ok: true,
    mode: process.env.COINGECKO_API_KEY ? "live" : "demo",
    service: "poolguard",
  });
}
