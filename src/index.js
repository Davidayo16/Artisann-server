import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectToDatabase } from './config/db.js';
import router from './routes/index.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'production') {
	app.use(morgan('dev'));
}

// Static uploads
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

app.use('/api', router);
app.get('/', (_req, res) => {
	res.json({ status: 'ok', name: 'artisan-app API' });
});

const port = process.env.PORT || 4000;
const mongoUri = process.env.MONGO_URI;

(async () => {
	try {
		await connectToDatabase(mongoUri);
		app.listen(port, () => {
			console.log(`API listening on http://localhost:${port}`);
		});
	} catch (error) {
		console.error('Failed to start server:', error);
		process.exit(1);
	}
})();

export default app;
