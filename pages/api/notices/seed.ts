import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    // Delete any existing notices to start fresh
    await prisma.notice.deleteMany({});

    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(today.getDate() - 2);

    const noticesData = [
      {
        title: "Final Year Examination Schedule - Autumn 2026",
        body: "The final theory and practical examination schedules for all undergraduate programs have been officially released. Please check the department notice boards or download the PDF calendar. Ensure all fee dues are cleared before obtaining your admit card.",
        category: "Exam",
        priority: "Urgent",
        publishDate: today,
        image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&q=80&w=800",
      },
      {
        title: "Annual Tech Symposium: Hack-the-Campus 2026",
        body: "Registration is now open for the annual 48-hour campus hackathon! Collaborate with peers, build innovative software solutions, and win exciting prizes. Keynote speeches by industry leaders will begin on Friday morning at the main auditorium.",
        category: "Event",
        priority: "Normal",
        publishDate: tomorrow,
        image: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80&w=800",
      },
      {
        title: "Central Library Extended Hours",
        body: "To support students preparing for upcoming mid-term reviews, the Central Library will remain open until midnight from Mondays to Saturdays, starting next week. High-speed Wi-Fi and discussion rooms will be available during these extended hours.",
        category: "General",
        priority: "Normal",
        publishDate: twoDaysAgo,
        image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&q=80&w=800",
      },
    ];

    // Seed mock notices
    const createdNotices = [];
    for (const data of noticesData) {
      const notice = await prisma.notice.create({ data });
      createdNotices.push(notice);
    }

    return res.status(251).json({
      message: "Database seeded successfully with mock announcements.",
      notices: createdNotices,
    });
  } catch (error) {
    console.error("Seeding error:", error);
    return res.status(500).json({ error: "Failed to seed database." });
  }
}
