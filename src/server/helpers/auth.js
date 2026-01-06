import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const hashedPassword = async (password) => {
  try {
    const slatRound = 10;
    const hashed = await bcrypt.hash(password, slatRound);
    return hashed;
  } catch (error) {
    console.log("Error in hashing password", error);
    throw error;
  }
};

export const comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
};

export const createToken = async ({ _id }) => {
  try {
    return jwt.sign({ _id }, process.env.JWT_SECRET);
  } catch (error) {
    
    console.log(error)
  }
};

export const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};
