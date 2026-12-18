const mongoose = require("mongoose");
const fetch = require("node-fetch");

const MONGO_URI = "mongodb+srv://phamthucdung04012012_db_user:Dung04%2F01%2F2012%40@cluster0.wurl4c5.mongodb.net/?retryWrites=true&w=majority";

const KeySchema = new mongoose.Schema({
  key: { type: String, required: true },
  hwid: String,
  createdAt: { type: Date, default: Date.now },
});

const KeyModel = mongoose.models.Key || mongoose.model("Key", KeySchema);

async function connectDB() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(MONGO_URI);
  }
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    await connectDB();

    if (req.url.startsWith("/getkey")) {
      const hwid = req.headers["x-hwid"] || req.query.hwid || "unknown";

      const laymaEndpoint = `https://layma.net/api/get?hwid=${encodeURIComponent(hwid)}`;
      const response = await fetch(laymaEndpoint);
      const externalData = await response.json();
      
      const generatedKey = externalData.key || "default-key-" + hwid;

      const savedDoc = await KeyModel.create({
        key: generatedKey,
        hwid: hwid,
      });

      return res.status(200).json({
        status: "success",
        key: generatedKey,
        database_id: savedDoc._id,
      });
    }

    return res.status(200).json({ status: "ok" });
  } catch (error) {
    console.error("Lỗi server:", error);
    return res.status(500).json({ status: "error", message: error.message });
  }
};
