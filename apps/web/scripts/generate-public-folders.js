const fs = require("fs");
const path = require("path");

const folderPath = path.join(__dirname, "../public/uploads");

if (!fs.existsSync(folderPath)) {
  fs.mkdirSync(folderPath, { recursive: true });
  console.log("✅ Created folder in public:", folderPath);
}
