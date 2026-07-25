import express from "express";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    userName: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    postalCode: {
      type: String,
      required: true,
      trim: true,
    },
    addressLine1: {
      type: String,
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// Hash the password before saving the user document
userSchema.pre("save", async function () {
  // skip hashing if the password is not modified
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

//instant method: Password comparison method for user authentication
// This method can be used to compare the provided password with the hashed password stored in the database.
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Customize the toJSON method to exclude the password field when converting the user document to JSON
userSchema.methods.toJSON = function () {
  const user = this.toObject({ virtuals: true });
  delete user.password; // Remove the password field from the returned object
  return user;
};

// convert the _id field to a string and include it in the JSON representation of the user document
userSchema.virtual("id").get(function () {
  return this._id.toHexString();
});

// Set the toJSON option to include virtuals when converting the user document to JSON
userSchema.set("toJSON", {
  virtuals: true,
});

const User = mongoose.model("User", userSchema);
export default User;
