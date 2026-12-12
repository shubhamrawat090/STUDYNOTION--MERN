
const mongoose = require("mongoose");

exports.connect = async () => {
  try {
    if (!process.env.MONGODB_URL) {
      throw new Error("MONGODB_URL is not configured");
    }

    await mongoose.connect(process.env.MONGODB_URL);

    console.log("DB Connection Success");
  } catch (error) {
    console.error("DB Connection Failed:", error.message);
    throw error;
  }
};
