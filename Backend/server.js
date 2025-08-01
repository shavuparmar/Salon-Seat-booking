import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "*" }));
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/salonBooking", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err));

// Schemas
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["user", "admin"], default: "user" },
});

const seatSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: String,
  price: { type: Number, required: true },
  isAvailable: { type: Boolean, default: true },
});

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  seat: { type: mongoose.Schema.Types.ObjectId, ref: "Seat", required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  service: { type: String, required: true },
  notes: String,
  createdAt: { type: Date, default: Date.now },
});

// Models
const User = mongoose.model("User", userSchema);
const Seat = mongoose.model("Seat", seatSchema);
const Booking = mongoose.model("Booking", bookingSchema);

// Middlewares
const authMiddleware = async (req, res, next) => {
  const userId = req.headers["x-user-id"];
  if (!userId) return res.status(401).json({ message: "User not authenticated" });
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(401).json({ message: "Invalid user" });
    req.user = user;
    next();
  } catch (err) {
    res.status(500).json({ message: "Server error in auth" });
  }
};

const adminMiddleware = (req, res, next) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Admin access only" });
  next();
};

// Routes
app.post("/api/register", async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    if (!username || !email || !password)
      return res.status(400).json({ message: "Missing fields" });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, password: hashed, role });
    res.status(201).json({ message: "User registered", user: { _id: user._id, username, email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: "Invalid credentials" });

    res.json({ message: "Login successful", user: { _id: user._id, username: user.username, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/api/profile", authMiddleware, (req, res) => {
  const { _id, username, email, role } = req.user;
  res.json({ id: _id, username, email, role });
});

app.put("/api/profile", authMiddleware, async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (username) user.username = username;
    if (email) user.email = email;
    if (password) user.password = await bcrypt.hash(password, 10);

    await user.save();
    res.json({ message: "Profile updated" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/bookings", async (req, res) => {
  try {
    const { name, email, phone, date, time, service, notes, user, seat } = req.body;

    if (!name || !email || !phone || !date || !time || !service || !user || !seat) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const booking = new Booking({
      name,
      email,
      phone,
      date,
      time,
      service,
      notes,
      user,
      seat,
    });

    await booking.save();
    res.status(201).json({ message: "Booking successful", booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to save booking." });
  }
});


app.get('/api/mybookings', authMiddleware, async (req, res) => {
  const userId = req.user._id; // extracted from auth token/session
  const bookings = await Booking.find({ user: userId }).populate('seat');
  res.json(bookings);
});

app.get("/api/seats", async (req, res) => {
  try {
    const seats = await Seat.find();
    res.json(seats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST: Create a seat
app.post("/api/seats", async (req, res) => {
  try {
    const { name, location, price, isAvailable } = req.body;
    const seat = await Seat.create({ name, location, price, isAvailable });
    res.status(201).json({ message: "Seat created", seat });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE: Remove a seat by ID
app.delete("/api/seats/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deletedSeat = await Seat.findByIdAndDelete(id);
    if (!deletedSeat) {
      return res.status(404).json({ message: "Seat not found" });
    }
    res.status(200).json({ message: "Seat deleted", seat: deletedSeat });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT: Update a seat by ID
app.put("/api/seats/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, location, price, isAvailable } = req.body;

    const updatedSeat = await Seat.findByIdAndUpdate(
      id,
      { name, location, price, isAvailable },
      { new: true, runValidators: true }
    );

    if (!updatedSeat) {
      return res.status(404).json({ message: "Seat not found" });
    }

    res.status(200).json({ message: "Seat updated", seat: updatedSeat });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});



app.get("/api/users", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/api/bookings", async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) return res.status(400).json({ message: "Missing user ID" });

    const bookings = await Booking.find({ user: userId }).populate("seat");

    return res.status(200).json({ bookings }); // Always return 200 with empty or filled array
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


app.get("/api/user/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Start Server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
