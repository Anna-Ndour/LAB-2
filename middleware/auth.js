const VALID_TOKEN = process.env.API_TOKEN || "lab2-secret-token";

function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];

  if (!authHeader) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Missing Authorization header",
    });
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Authorization header must use the Bearer scheme",
    });
  }

  const token = parts[1];
  if (token !== VALID_TOKEN) {
    return res.status(403).json({
      error: "Forbidden",
      message: "Invalid API token",
    });
  }

  next();
}

module.exports = authMiddleware;