import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

const VALID_CATEGORIES = ["Exam", "Event", "General"];
const VALID_PRIORITIES = ["Normal", "Urgent"];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const id = parseInt(req.query.id as string, 10);

  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid notice ID." });
  }

  // -------------------------------------------------------------------------
  // GET /api/notices/[id] — fetch single notice for edit pre-fill
  // -------------------------------------------------------------------------
  if (req.method === "GET") {
    try {
      const notice = await prisma.notice.findUnique({ where: { id } });
      if (!notice) {
        return res.status(404).json({ error: "Notice not found." });
      }
      return res.status(200).json(notice);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to fetch notice." });
    }
  }

  // -------------------------------------------------------------------------
  // PUT /api/notices/[id] — update a notice
  // -------------------------------------------------------------------------
  if (req.method === "PUT") {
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
      const existing = await prisma.notice.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ error: "Notice not found." });
      }

      const updated = await prisma.notice.update({
        where: { id },
        data: {
          title: title.trim(),
          body: body.trim(),
          category,
          priority,
          publishDate: new Date(publishDate),
          image: image && image.trim() !== "" ? image.trim() : null,
        },
      });
      return res.status(200).json(updated);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to update notice." });
    }
  }

  // -------------------------------------------------------------------------
  // DELETE /api/notices/[id] — delete a notice
  // -------------------------------------------------------------------------
  if (req.method === "DELETE") {
    try {
      const existing = await prisma.notice.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ error: "Notice not found." });
      }
      await prisma.notice.delete({ where: { id } });
      return res.status(200).json({ message: "Notice deleted successfully." });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to delete notice." });
    }
  }

  return res.status(405).json({ error: "Method not allowed." });
}
