import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

const VALID_CATEGORIES = ["Exam", "Event", "General"];
const VALID_PRIORITIES = ["Normal", "Urgent"];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === "GET") {
    // -----------------------------------------------------------------------
    // GET /api/notices — list all notices, Urgent first
    // -----------------------------------------------------------------------
    try {
      const notices = await prisma.notice.findMany({
        orderBy: [
          { priority: "desc" }, // "Urgent" > "Normal" lexicographically
          { createdAt: "desc" },
        ],
      });
      return res.status(200).json(notices);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to fetch notices." });
    }
  }

  if (req.method === "POST") {
    // -----------------------------------------------------------------------
    // POST /api/notices — create a new notice
    // -----------------------------------------------------------------------
    const { title, body, category, priority, publishDate, image } = req.body;

    // Server-side validation
    if (!title || typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({ error: "Title is required." });
    }
    if (!body || typeof body !== "string" || body.trim() === "") {
      return res.status(400).json({ error: "Body is required." });
    }
    if (!category || !VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({
        error: `Category must be one of: ${VALID_CATEGORIES.join(", ")}.`,
      });
    }
    if (!priority || !VALID_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        error: `Priority must be one of: ${VALID_PRIORITIES.join(", ")}.`,
      });
    }
    if (!publishDate || isNaN(new Date(publishDate).getTime())) {
      return res.status(400).json({ error: "A valid publish date is required." });
    }

    try {
      const notice = await prisma.notice.create({
        data: {
          title: title.trim(),
          body: body.trim(),
          category,
          priority,
          publishDate: new Date(publishDate),
          image: image && image.trim() !== "" ? image.trim() : null,
        },
      });
      return res.status(201).json(notice);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to create notice." });
    }
  }

  return res.status(405).json({ error: "Method not allowed." });
}
