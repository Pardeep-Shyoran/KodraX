import app from "./src/app.js";
import server from "./src/socketIOserver.js";
import connectDB from "./src/config/database.js";
import config from "./src/config/config.js";

connectDB();

const PORT = config.PORT || 3000;



server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});