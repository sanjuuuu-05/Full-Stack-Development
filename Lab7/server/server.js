const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/trackguardDB";
const PORT = process.env.PORT || 3001;

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((err) => console.log(err));

/* ---------- Schema & model ---------- */
const FIELDS = ["inspector", "section", "km", "reportedOn", "defectType", "severity", "status", "note"];

const defectSchema = new mongoose.Schema(
  {
    inspector: { type: String, required: [true, "Inspector is required"], trim: true },
    section: { type: String, required: [true, "Section is required"], trim: true },
    km: { type: Number, required: [true, "Kilometre marker is required"], min: [0, "Kilometre marker cannot be negative"] },
    reportedOn: { type: String, required: [true, "Report date is required"] },
    defectType: { type: String, required: [true, "Defect type is required"], trim: true },
    severity: { type: String, enum: ["Low", "Medium", "High"], required: true },
    status: { type: String, enum: ["Open", "In Progress", "Resolved"], default: "Open" },
    note: { type: String, trim: true, default: "" },
    // Normalised "section|km|type" used to spot duplicate reports
    dupKey: { type: String, index: true },
  },
  { timestamps: true }
);

defectSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    delete ret._id;
    delete ret.dupKey;
    return ret;
  },
});

const Defect = mongoose.model("Defect", defectSchema);

/* ---------- Duplicate handling ---------- */
// Two reports are duplicates when they describe the same defect type at the same
// section and kilometre marker while the earlier one is still unresolved.
// Case and surrounding spaces are ignored. A Resolved defect never blocks a new report.
const makeDupKey = (d) =>
  `${String(d.section || "").trim().toLowerCase()}|${Number(d.km)}|${String(d.defectType || "").trim().toLowerCase()}`;

const findDuplicate = (key, excludeId) => {
  const query = { dupKey: key, status: { $ne: "Resolved" } };
  if (excludeId) query._id = { $ne: excludeId };
  return Defect.findOne(query);
};

const duplicateResponse = (res, duplicate) =>
  res.status(409).json({
    message: "A matching unresolved defect is already reported at this location.",
    duplicate,
  });

const isForced = (req) => req.query.force === "true";

const sendError = (res, err) => {
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors).map((e) => e.message).join(". ");
    return res.status(400).json({ message });
  }
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid defect id" });
  console.log(err);
  return res.status(500).json({ message: "Server error" });
};

const pick = (body) => {
  const out = {};
  FIELDS.forEach((f) => {
    if (body[f] !== undefined) out[f] = body[f];
  });
  return out;
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/* ---------- Routes ---------- */
app.get("/", (req, res) => {
  res.send("TrackGuard MERN Defect API Running...");
});

// READ - all defects, newest first
app.get("/defects", async (req, res) => {
  try {
    const defects = await Defect.find().sort({ createdAt: -1 });
    res.json(defects);
  } catch (err) {
    sendError(res, err);
  }
});

// SEARCH - inspector, section, defect type or note
app.get("/defects/search/:term", async (req, res) => {
  try {
    const rx = new RegExp(escapeRegex(req.params.term), "i");
    const defects = await Defect.find({
      $or: [{ inspector: rx }, { section: rx }, { defectType: rx }, { note: rx }],
    }).sort({ createdAt: -1 });
    res.json(defects);
  } catch (err) {
    sendError(res, err);
  }
});

// CREATE
app.post("/defects", async (req, res) => {
  try {
    const defect = new Defect(pick(req.body));
    defect.dupKey = makeDupKey(defect);
    await defect.validate();

    if (!isForced(req) && defect.status !== "Resolved") {
      const existing = await findDuplicate(defect.dupKey);
      if (existing) return duplicateResponse(res, existing);
    }

    await defect.save();
    res.status(201).json(defect);
  } catch (err) {
    sendError(res, err);
  }
});

// UPDATE (full or partial)
app.put("/defects/:id", async (req, res) => {
  try {
    const defect = await Defect.findById(req.params.id);
    if (!defect) return res.status(404).json({ message: "Defect not found" });

    const wasResolved = defect.status === "Resolved";
    const oldKey = defect.dupKey;

    defect.set(pick(req.body));
    defect.dupKey = makeDupKey(defect);
    await defect.validate();

    // Only check when the location/type changed or a resolved defect is reopened
    const needsCheck = defect.dupKey !== oldKey || (wasResolved && defect.status !== "Resolved");
    if (!isForced(req) && needsCheck && defect.status !== "Resolved") {
      const existing = await findDuplicate(defect.dupKey, defect._id);
      if (existing) return duplicateResponse(res, existing);
    }

    await defect.save();
    res.json(defect);
  } catch (err) {
    sendError(res, err);
  }
});

// DELETE
app.delete("/defects/:id", async (req, res) => {
  try {
    const removed = await Defect.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ message: "Defect not found" });
    res.json({ message: "Defect deleted successfully" });
  } catch (err) {
    sendError(res, err);
  }
});

app.listen(PORT, () => {
  console.log(`Server Running on Port ${PORT}`);
});
