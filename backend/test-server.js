const express = require("express");
const app = express();

app.use(express.json());

// Test endpoint
app.post("/api/generate-questions", (req, res) => {
  console.log("Endpoint hit!");
  res.json({ message: "Test successful", body: req.body });
});

app.listen(5001, () => {
  console.log("Test server running on port 5001");
  console.log("Routes registered:");
  app._router.stack.forEach((r) => {
    if (r.route && r.route.path) {
      console.log(`  ${Object.keys(r.route.methods)} ${r.route.path}`);
    }
  });
});

// Made with Bob
