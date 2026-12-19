function formatTime() {
  return new Date().toLocaleString("tr-TR");
}

const logger = (req, res, next) => {
  const start = Date.now();

  res.on("finish", () => {
    const sureMs = Date.now() - start;
    console.log(
      `[${formatTime()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${sureMs}ms)`
    );
  });

  next();
};

logger.info = (mesaj, detay = null) => {
  console.log(`[INFO] [${formatTime()}] ${mesaj}`, detay ?? "");
};

logger.warn = (mesaj, detay = null) => {
  console.warn(`[WARN] [${formatTime()}] ${mesaj}`, detay ?? "");
};

logger.error = (mesaj, detay = null) => {
  console.error(`[ERROR] [${formatTime()}] ${mesaj}`, detay ?? "");
};

module.exports = logger;