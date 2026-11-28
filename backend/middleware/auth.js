
const jwt = require("jsonwebtoken");

// VERIFY USER TOKEN
function verifyToken(req, res, next) {

    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. Login required."
        });
    }

    const token = authorization.split(" ")[1];

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token"
        });

    }
}


// VERIFY ADMIN
function verifyAdmin(req, res, next) {

    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            message: "Administrator access required"
        });
    }

    next();
}

module.exports = {
    verifyToken,
    verifyAdmin
};
