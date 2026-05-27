import { config } from 'dotenv';
config(); // load .env before anything else

import app from './app.js';
import connectToDB from './configs/dbConn.js';

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  await connectToDB();
  console.log(`Server running at http://localhost:${PORT}`);
});
