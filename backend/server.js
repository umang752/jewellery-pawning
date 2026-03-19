const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

require('dotenv').config();
const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const { MongoMemoryServer } = require('mongodb-memory-server');

// MongoDB connection
const connectDB = async () => {
  let uri = process.env.MONGODB_URI;
  if (!uri) {
    const mongoServer = await MongoMemoryServer.create();
    uri = mongoServer.getUri();
    console.log("Using in-memory MongoDB! URL:", uri);
  } else {
    console.log("Using MongoDB from .env URI");
  }
  
  await mongoose.connect(uri);
  console.log("Connected to MongoDB successfully!");
};

connectDB().catch(err => {
  console.error("MongoDB connection error:", err);
});

const Entry = require('./models/Entry');

// API Routes
app.post('/api/entries', async (req, res) => {
  try {
    const newEntry = new Entry(req.body);
    const savedEntry = await newEntry.save();
    res.status(201).json(savedEntry);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/entries/search', async (req, res) => {
  try {
    const { q, startDate, endDate } = req.query;
    
    if (!q && !startDate && !endDate) {
      return res.status(200).json([]);
    }

    const query = {};

    if (q) {
      const regex = new RegExp(q, 'i');
      query.$or = [
        { customerName: { $regex: regex } },
        { guardianName: { $regex: regex } },
        { articleName: { $regex: regex } }
      ];
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const entries = await Entry.find(query).sort({ createdAt: -1 }).limit(50);
    res.status(200).json(entries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/entries/:id', async (req, res) => {
  try {
    const entry = await Entry.findById(req.params.id);
    if (!entry) return res.status(404).json({ error: 'Entry not found' });
    res.status(200).json(entry);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/entries/:id', async (req, res) => {
  try {
    const updatedEntry = await Entry.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updatedEntry) return res.status(404).json({ error: 'Entry not found' });
    res.status(200).json(updatedEntry);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/dashboard', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const status = req.query.status || 'published';
    const skip = (page - 1) * limit;

    const entries = await Entry.find({ status }).sort({ createdAt: -1 }).skip(skip).limit(limit);
    const totalEntriesForStatus = await Entry.countDocuments({ status });
    
    // Calculate simple stats only for published entries
    const aggregate = await Entry.aggregate([
      { $match: { status: 'published' } },
      {
        $group: {
          _id: null,
          totalLoaned: { $sum: "$amountNeeded" },
          totalGoldWeight: {
            $sum: { $cond: [{ $eq: ["$metalType", "gold"] }, "$jewelryWeight", 0] }
          },
          totalSilverWeight: {
            $sum: { $cond: [{ $eq: ["$metalType", "silver"] }, "$jewelryWeight", 0] }
          }
        }
      }
    ]);

    const stats = aggregate.length > 0 ? aggregate[0] : { totalLoaned: 0, totalGoldWeight: 0, totalSilverWeight: 0, count: 0 };
    
    res.status(200).json({
      recentEntries: entries,
      totalPages: Math.ceil(totalEntriesForStatus / limit),
      stats: {
        totalEntries: stats.count || 0,
        totalLoaned: stats.totalLoaned || 0,
        totalGoldWeight: stats.totalGoldWeight || 0,
        totalSilverWeight: stats.totalSilverWeight || 0
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
