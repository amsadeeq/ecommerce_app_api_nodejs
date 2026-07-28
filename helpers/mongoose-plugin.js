// This function adds common virtual properties to a Mongoose schema
export const addCommonVirtuals = (schema) => {
  // Add a virtual property 'id' that returns the hexadecimal string representation of the '_id' field
  schema.virtual("id").get(function () {
    return this._id.toHexString(); // Convert the ObjectId to a hexadecimal string
  });

  // Set the toJSON option to include virtuals when converting the document to JSON
  schema.set("toJSON", {
    virtuals: true, // Include virtual properties in the JSON representation of the document
  });
};
