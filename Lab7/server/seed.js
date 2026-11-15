// Loads the sample defects from the earlier JSON Server version into MongoDB.
// Run once with:  npm run seed   (MongoDB must be running)
const mongoose = require("mongoose");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/trackguardDB";

const sample = [
  { inspector: "R. Adebayo", section: "Section 14B", km: 42.3, reportedOn: "2026-10-20", defectType: "Crack", severity: "High", status: "Open", note: "Hairline crack on the outer rail near the joint." },
  { inspector: "L. Fernandes", section: "Section 09A", km: 18.7, reportedOn: "2026-10-22", defectType: "Misalignment", severity: "Medium", status: "In Progress", note: "Minor lateral misalignment after monsoon washout." },
  { inspector: "S. Kulkarni", section: "Section 31D", km: 61.0, reportedOn: "2026-10-24", defectType: "Surface Wear", severity: "Low", status: "Resolved", note: "Rail head wear within tolerance, re-checked and cleared." },
  { inspector: "M. Iyer", section: "Section 31D", km: 77.5, reportedOn: "2026-10-27", defectType: "Loose Fastener", severity: "Medium", status: "Open", note: "Three clips missing on consecutive sleepers." },
];

const dupKey = (d) => `${d.section.trim().toLowerCase()}|${Number(d.km)}|${d.defectType.trim().toLowerCase()}`;

(async () => {
  await mongoose.connect(MONGO_URI);
  const col = mongoose.connection.collection("defects");
  const count = await col.countDocuments();
  if (count > 0) {
    console.log(`defects collection already has ${count} documents - nothing seeded.`);
  } else {
    const now = Date.now();
    await col.insertMany(
      sample.map((d, i) => ({ ...d, dupKey: dupKey(d), createdAt: new Date(now - i * 1000), updatedAt: new Date(now) }))
    );
    console.log(`Seeded ${sample.length} defects into trackguardDB.defects`);
  }
  await mongoose.disconnect();
})();
