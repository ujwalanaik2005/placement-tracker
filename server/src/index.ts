import express from "express";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.get("/", (_request, response) => {
  response.send("Placement Tracker API is running.");
});

app.listen(port, () => {
  console.log(`Placement Tracker API listening on port ${port}`);
});
