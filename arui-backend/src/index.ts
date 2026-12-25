import app from './server.js';
import dotenv from 'dotenv';
import { runLifecycleScheduler, sendPendingLifecycleEmails } from './modules/arii/lifecycle.service.js';

dotenv.config();

const PORT = parseInt(process.env.PORT || '4000', 10);

const server = app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 ARII / ARUI Production Backend Service is Running!`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/health`);
  console.log(`📋 API Base: http://localhost:${PORT}/api/v1`);
  console.log(`🔄 ARII Lifecycle: http://localhost:${PORT}/api/v1/arii`);
  console.log(`====================================================`);
});

const lifecycleTick = async () => {
  try {
    await runLifecycleScheduler();
    await sendPendingLifecycleEmails();
  } catch (err) {
    console.error('ARII lifecycle scheduler tick error:', err);
  }
};

const initialTimer = setTimeout(lifecycleTick, 5000);
initialTimer.unref?.();
const intervalTimer = setInterval(lifecycleTick, 60000);
intervalTimer.unref?.();

function shutdown() {
  clearTimeout(initialTimer);
  clearInterval(intervalTimer);
  server.close(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
