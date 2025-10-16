import Job from '../models/Job.js';
import Bid from '../models/Bid.js';

export async function createJob(req, res) {
	try {
		const userId = req.user.id;
		const { title, description, trade, location, budgetMin, budgetMax } = req.body;
		
		if (!title || !description || !trade) {
			return res.status(400).json({ message: 'title, description, and trade are required' });
		}

		const job = await Job.create({ 
			postedBy: userId, 
			title, 
			description, 
			trade, 
			location, 
			budgetMin, 
			budgetMax,
			status: 'open'
		});
		
		return res.status(201).json(job);
	} catch (error) {
		console.error('Create job error:', error);
		return res.status(500).json({ message: 'Failed to create job' });
	}
}

export async function listJobs(req, res) {
	try {
		const { status, trade, location, page = 1, limit = 10 } = req.query;
		const filters = {};
		
		if (status) filters.status = status;
		if (trade) filters.trade = trade;
		if (location) filters.location = { $regex: location, $options: 'i' }; // Case-insensitive search
		
		const pageNum = Math.max(1, Number(page));
		const pageSize = Math.min(50, Math.max(1, Number(limit)));
		
		const [items, total] = await Promise.all([
			Job.find(filters)
				.populate('postedBy', 'fullName email')
				.sort({ createdAt: -1 })
				.skip((pageNum - 1) * pageSize)
				.limit(pageSize)
				.lean(),
			Job.countDocuments(filters)
		]);

		// Get bid counts for each job
		const jobIds = items.map(job => job._id);
		const bidCounts = await Bid.aggregate([
			{ $match: { job: { $in: jobIds } } },
			{ $group: { _id: '$job', count: { $sum: 1 } } }
		]);

		const bidCountMap = {};
		bidCounts.forEach(bc => {
			bidCountMap[bc._id.toString()] = bc.count;
		});

		const itemsWithBidCount = items.map(job => ({
			...job,
			bidCount: bidCountMap[job._id.toString()] || 0
		}));
		
		return res.json({ 
			items: itemsWithBidCount, 
			page: pageNum, 
			limit: pageSize, 
			total, 
			totalPages: Math.ceil(total / pageSize) 
		});
	} catch (error) {
		console.error('List jobs error:', error);
		return res.status(500).json({ message: 'Failed to fetch jobs' });
	}
}

export async function getJob(req, res) {
	try {
		const { id } = req.params;
		const job = await Job.findById(id)
			.populate('postedBy', 'fullName email')
			.populate('awardedTo', 'fullName email')
			.lean();
			
		if (!job) return res.status(404).json({ message: 'Job not found' });
		
		// Get bid count
		const bidCount = await Bid.countDocuments({ job: id });
		
		return res.json({ ...job, bidCount });
	} catch (error) {
		console.error('Get job error:', error);
		return res.status(500).json({ message: 'Failed to fetch job' });
	}
}

export async function updateJobStatus(req, res) {
	try {
		const userId = req.user.id;
		const { id } = req.params;
		const { status } = req.body;
		
		const job = await Job.findOne({ _id: id, postedBy: userId });
		if (!job) return res.status(404).json({ message: 'Job not found or unauthorized' });
		
		const validStatuses = ['open', 'awarded', 'completed', 'cancelled'];
		if (status && !validStatuses.includes(status)) {
			return res.status(400).json({ message: 'Invalid status' });
		}
		
		job.status = status || job.status;
		await job.save();
		
		return res.json(job);
	} catch (error) {
		console.error('Update job status error:', error);
		return res.status(500).json({ message: 'Failed to update job status' });
	}
}

export async function awardBid(req, res) {
	try {
		const userId = req.user.id;
		const { jobId, bidId } = req.body;
		
		if (!jobId || !bidId) {
			return res.status(400).json({ message: 'jobId and bidId are required' });
		}
		
		const job = await Job.findOne({ _id: jobId, postedBy: userId });
		if (!job) return res.status(404).json({ message: 'Job not found or unauthorized' });
		
		if (job.status !== 'open') {
			return res.status(400).json({ message: 'Job is not open for bidding' });
		}
		
		const bid = await Bid.findOne({ _id: bidId, job: jobId });
		if (!bid) return res.status(404).json({ message: 'Bid not found' });
		
		// Award the job
		job.awardedTo = bid.artisan;
		job.status = 'awarded';
		await job.save();
		
		// Update bid statuses
		bid.status = 'accepted';
		await bid.save();
		
		// Reject all other bids
		await Bid.updateMany(
			{ job: jobId, _id: { $ne: bidId } }, 
			{ $set: { status: 'rejected' } }
		);
		
		return res.json({ 
			message: 'Bid awarded successfully',
			jobId: job._id, 
			awardedTo: job.awardedTo 
		});
	} catch (error) {
		console.error('Award bid error:', error);
		return res.status(500).json({ message: 'Failed to award bid' });
	}
}

export async function deleteJob(req, res) {
	try {
		const userId = req.user.id;
		const { id } = req.params;
		
		const job = await Job.findOne({ _id: id, postedBy: userId });
		if (!job) return res.status(404).json({ message: 'Job not found or unauthorized' });
		
		// Delete associated bids
		await Bid.deleteMany({ job: id });
		
		// Delete job
		await job.deleteOne();
		
		return res.json({ message: 'Job deleted successfully' });
	} catch (error) {
		console.error('Delete job error:', error);
		return res.status(500).json({ message: 'Failed to delete job' });
	}
}