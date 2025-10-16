import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
	fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
	destination: function (_req, _file, cb) {
		cb(null, uploadsDir);
	},
	filename: function (_req, file, cb) {
		const ext = path.extname(file.originalname);
		const base = path.basename(file.originalname, ext).replace(/\s+/g, '-').toLowerCase();
		const stamp = Date.now();
		cb(null, `${base}-${stamp}${ext}`);
	}
});

function fileFilter(_req, file, cb) {
	if (!file.mimetype.startsWith('image/')) {
		return cb(new Error('Only image uploads are allowed'));
	}
	cb(null, true);
}

export const uploadImage = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });
