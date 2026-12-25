import app from './server.js';
import dotenv from 'dotenv';
import { runLifecycleScheduler, sendPendingLifecycleEmails } from './modules/lifecycle/lifecycle.service.js';

dotenv.config();

const PORT = parseInt(process.env.PORT || '4000', 10);

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 ARUI Production Backend Service is Running!`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/health`);
  console.log(`📋 API Base: http://localhost:${PORT}/api/v1`);
  console.log(`====================================================`);
});


// Durable ARII lifecycle scheduler. Database-backed events survive restarts;
// advisory locking and unique event keys prevent duplicate notifications.
const lifecycleTick = async () => {
  try {
    await runLifecycleScheduler();
    await sendPendingLifecycleEmails();
  } catch (error) {
    console.error('[ARII lifecycle scheduler]', error);
  }
};
setTimeout(() => { void lifecycleTick(); }, 5000);
setInterval(() => { void lifecycleTick(); }, 60_000);
