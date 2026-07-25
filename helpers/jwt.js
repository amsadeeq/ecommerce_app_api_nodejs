import jsonwebtoken from "jsonwebtoken"; // Import the jsonwebtoken library for generating JWT tokens
import dotenv from "dotenv"; // Import dotenv to load environment variables from a .env file
dotenv.config(); // Load environment variables from the .env file into process.env

// Generate a JWT token for the user
export const generateToken = (user) => {
  // Create a JWT token with the user's information and a secret key, and set an expiration time for the token
  return jsonwebtoken.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
      userName: user.userName,
      phoneNumber: user.phoneNumber,
    },
    process.env.SECRET, // Use the secret key from the environment variables to sign the token
    {
      expiresIn: "7d", // Token expiration time
    },
  );
};
