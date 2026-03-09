import http from 'node:http';
import { env } from 'process';
import appInstance from './src/app.js';
const PORT = env.PORT;
try {
    await appInstance.initialize();
    const server = http.createServer(appInstance.app);
    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}
catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
}
