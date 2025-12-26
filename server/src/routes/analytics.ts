import { Router } from "express";
import { Lead } from "../models/Lead";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();

router.use(authMiddleware);

router.get("/overview", async (req: AuthRequest, res) => {
  const owner = req.userId;

  const [byStatus, bySource, totalLeads] = await Promise.all([
    Lead.aggregate([
      { $match: { owner } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Lead.aggregate([
      { $match: { owner } },
      {
        $group: {
          _id: { $ifNull: ["$source", "Unknown"] },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),
    Lead.countDocuments({ owner }),
  ]);

  const statusMap = byStatus.reduce<Record<string, number>>((acc, row) => {
    acc[row._id] = row.count;
    return acc;
  }, {});

  const converted = statusMap["converted"] || 0;
  const conversionRate = totalLeads > 0 ? (converted / totalLeads) * 100 : 0;

  res.json({
    totalLeads,
    byStatus: ["new", "contacted", "converted", "lost"].map((status) => ({
      status,
      count: statusMap[status] || 0,
    })),
    bySource: bySource.map((row) => ({
      source: row._id,
      count: row.count,
    })),
    conversionRate,
  });
});

export default router;


