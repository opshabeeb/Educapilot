import mongoose from "mongoose";

const connectDb = async () => {
  try {
    const con = await mongoose.connect(process.env.MONGO_URL);
    console.log(`connected with db ${con.connection.host}`);
  } catch (error) {
    console.log("error in connecting db", error);
  }
};

export default connectDb;
