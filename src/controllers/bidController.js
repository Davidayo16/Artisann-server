import Bid from '../models/Bid.js';
import Job from '../models/Job.js';

export async function createBid(req, res) {
	try {
		const artisanId = req.user.id;
		const { job, amount, message } = req.body;
		
		// Validate required fields
		if (!job || !amount) {
			return res.status(400).json({ message: 'job and amount are required' });
		}
		
		// Validate amount
		if (Number(amount) <= 0) {
			return res.status(400).json({ message: 'Amount must be greater than 0' });
		}
		
		// Check if job exists and is open
		const jobDoc = await Job.findById(job);
		if (!jobDoc) {
			return res.status(404).json({ message: 'Job not found' });
		}
		
		if (jobDoc.status !== 'open') {
			return res.status(400).json({ message: 'Job is not open for bidding' });
		}
		
		// Check if artisan already bid on this job
		const existingBid = await Bid.findOne({ job, artisan: artisanId });
		if (existingBid) {
			return res.status(400).json({ message: 'You have already submitted a bid for this job' });
		}
		
		// Create the bid
		const bid = await Bid.create({ 
			job, 
			artisan: artisanId, 
			amount: Number(amount), 
			message,
			status: 'pending'
		});
		
		// Return populated bid
		const populatedBid = await Bid.findById(bid._id)
			.populate('artisan', 'fullName email')
			.lean();
		
		return res.status(201).json(populatedBid);
	} catch (error) {
		console.error('Create bid error:', error);
		return res.status(500).json({ message: 'Failed to create bid' });
	}
}

export async function listBidsForJob(req, res) {
	try {
		const { jobId } = req.params;
		
		// Check if job exists
		const job = await Job.findById(jobId);
		if (!job) {
			return res.status(404).json({ message: 'Job not found' });
		}
		
		// Get bids with artisan info
		const bids = await Bid.find({ job: jobId })
			.populate('artisan', 'fullName email')
			.sort({ createdAt: -1 })
			.lean();
		
		return res.json(bids);
	} catch (error) {
		console.error('List bids error:', error);
		return res.status(500).json({ message: 'Failed to fetch bids' });
	}
}

export async function getArtisanBids(req, res) {
	try {
		const artisanId = req.user.id;
		
		const bids = await Bid.find({ artisan: artisanId })
			.populate('job')
			.sort({ createdAt: -1 })
			.lean();
		
		return res.json(bids);
	} catch (error) {
		console.error('Get artisan bids error:', error);
		return res.status(500).json({ message: 'Failed to fetch your bids' });
	}
}

export async function updateBid(req, res) {
	try {
		const artisanId = req.user.id;
		const { id } = req.params;
		const { amount, message } = req.body;
		
		const bid = await Bid.findOne({ _id: id, artisan: artisanId });
		if (!bid) {
			return res.status(404).json({ message: 'Bid not found or unauthorized' });
		}
		
		if (bid.status !== 'pending') {
			return res.status(400).json({ message: 'Cannot update bid after it has been processed' });
		}
		
		// Check if job is still open
		const job = await Job.findById(bid.job);
		if (job.status !== 'open') {
			return res.status(400).json({ message: 'Job is no longer open for bidding' });
		}
		
		if (amount) bid.amount = Number(amount);
		if (message !== undefined) bid.message = message;
		
		await bid.save();
		
		const populatedBid = await Bid.findById(bid._id)
			.populate('artisan', 'fullName email')
			.lean();
		
		return res.json(populatedBid);
	} catch (error) {
		console.error('Update bid error:', error);
		return res.status(500).json({ message: 'Failed to update bid' });
	}
}

export async function deleteBid(req, res) {
	try {
		const artisanId = req.user.id;
		const { id } = req.params;
		
		const bid = await Bid.findOne({ _id: id, artisan: artisanId });
		if (!bid) {
			return res.status(404).json({ message: 'Bid not found or unauthorized' });
		}
		
		if (bid.status !== 'pending') {
			return res.status(400).json({ message: 'Cannot delete bid after it has been processed' });
		}
		
		await bid.deleteOne();
		
		return res.json({ message: 'Bid deleted successfully' });
	} catch (error) {
		console.error('Delete bid error:', error);
		return res.status(500).json({ message: 'Failed to delete bid' });
	}
}