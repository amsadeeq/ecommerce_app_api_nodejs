export const handleRouteError = (err, res) => {
  console.log("Error Happen:", err);
  res.status(500).json({
    success: false,
    message: err.message,
  });
};
