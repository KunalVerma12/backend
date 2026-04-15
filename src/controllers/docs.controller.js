const { swaggerDocument } = require("../docs/swagger");

const getDocs = (req, res) => {
  res.status(200).json(swaggerDocument);
};

module.exports = { getDocs };
