import React, { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { GetServerSideProps } from "next";
import { prisma } from "@/lib/prisma";
import DeleteModal from "@/components/DeleteModal";

interface Notice {
  id: number;
  title: string;
  body: string;
  category: string;
  priority: string;
  publishDate: string;
  image: string | null;
  createdAt: string;
}

interface HomeProps {
  notices: Notice[];
}

const CATEGORIES = ["All", "Exam", "Event", "General"] as const;

const categoryConfig: Record<string, { color: string; icon: string; badge: string }> = {
  Exam: {
    color: "bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800/50",
    icon: "📝",
    badge: "text-blue-600 dark:text-blue-400",
  },
  Event: {
    color: "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800/50",
    icon: "🎉",
    badge: "text-emerald-600 dark:text-emerald-400",
  },
  General: {
    color: "bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800/50 dark:text-zinc-400 dark:border-zinc-700/50",
    icon: "📌",
    badge: "text-zinc-600 dark:text-zinc-400",
  },
};

const formatDate = (dateString: string) => {
  try {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateString;
  }
};

const isNewNotice = (createdAt: string) => {
  const daysSinceCreation = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24);
  return daysSinceCreation < 2;
};

export default function Home({ notices: initialNotices }: HomeProps) {
  const router = useRouter();
  const [notices, setNotices] = useState<Notice[]>(initialNotices);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [noticeToDelete, setNoticeToDelete] = useState<{ id: number; title: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  React.useEffect(() => {
    setNotices(initialNotices);
  }, [initialNotices]);

  const filteredNotices = notices.filter((notice) => {
    const matchesCategory = selectedCategory === "All" || notice.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      notice.title.toLowerCase().includes(q) ||
      notice.body.toLowerCase().includes(q) ||
      notice.category.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const urgentCount = notices.filter((n) => n.priority === "Urgent").length;

  const handleDeleteClick = (id: number, title: string) => {
    setNoticeToDelete({ id, title });
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!noticeToDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/notices/${noticeToDelete.id}`, { method: "DELETE" });
      if (res.ok) {
        setNotices((prev) => prev.filter((n) => n.id !== noticeToDelete.id));
        setIsDeleteOpen(false);
        setNoticeToDelete(null);
        router.replace(router.asPath);
      } else {
        alert("Failed to delete. Please try again.");
      }
    } catch {
      alert("Network error. Failed to delete notice.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Notice Board — Campus Announcements</title>
        <meta name="description" content="Official campus announcements, exam schedules, events and notices." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>📋</text></svg>" />
      </Head>

      <div className="min-h-screen bg-[#f8f9fc] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 transition-colors duration-300">

        {/* Top gradient bar */}
        <div className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 z-50" />

        {/* Navbar */}
        <nav className="fixed top-[3px] left-0 right-0 z-40 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-200/70 dark:border-zinc-800/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-16 flex items-center justify-between gap-4">
              {/* Logo */}
              <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-sm shadow-md shadow-indigo-500/25 group-hover:shadow-indigo-500/40 transition-shadow">
                  📋
                </div>
                <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
                  Notice<span className="text-indigo-600 dark:text-indigo-400">Board</span>
                </span>
              </Link>

              {/* Inline search (hidden on mobile) */}
              <div className="hidden md:flex flex-1 max-w-md relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search announcements..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                />
              </div>

              {/* Right Actions */}
              <div className="flex items-center gap-3">
                {urgentCount > 0 && (
                  <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 dark:bg-red-950/30 border border-red-200/60 dark:border-red-800/50 text-red-600 dark:text-red-400 text-xs font-semibold">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                    </span>
                    {urgentCount} Urgent
                  </div>
                )}
                <Link
                  href="/notices/new"
                  id="new-notice-link"
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 rounded-xl shadow-md shadow-indigo-500/20 transition-all hover:shadow-lg hover:shadow-indigo-500/30 active:scale-[0.98]"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                  </svg>
                  <span className="hidden sm:inline">Add Notice</span>
                  <span className="sm:hidden">Add</span>
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Page offset for fixed nav */}
        <div className="pt-[67px]">

          {/* Hero */}
          <section className="relative bg-white dark:bg-zinc-900 border-b border-zinc-200/60 dark:border-zinc-800/60 overflow-hidden">
            {/* Decorative orbs */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/8 dark:bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-violet-500/8 dark:bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 relative">
              <div className="flex flex-col gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-800/50 text-indigo-700 dark:text-indigo-400 text-xs font-semibold mb-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                    Official Campus Portal
                  </div>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 leading-tight">
                    Campus{" "}
                    <span className="bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
                      Announcement
                    </span>{" "}
                    Board
                  </h1>
                  <p className="mt-3 text-base text-zinc-500 dark:text-zinc-400 max-w-xl leading-relaxed">
                    Stay informed with the latest exam schedules, student events, and official campus announcements — all in one place.
                  </p>
                </div>

                {/* Stats bar */}
                <div className="flex flex-wrap items-center gap-4">
                  {[
                    { label: "Total", count: notices.length, icon: "📋" },
                    { label: "Urgent", count: urgentCount, icon: "🔴" },
                    { label: "Exams", count: notices.filter((n) => n.category === "Exam").length, icon: "📝" },
                    { label: "Events", count: notices.filter((n) => n.category === "Event").length, icon: "🎉" },
                  ].map((stat) => (
                    <div key={stat.label} className="flex items-center gap-2 px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/50 rounded-xl">
                      <span className="text-base">{stat.icon}</span>
                      <div>
                        <p className="text-xl font-bold text-zinc-900 dark:text-zinc-50 leading-none">{stat.count}</p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{stat.label}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Mobile search */}
                <div className="md:hidden relative">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search announcements..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Main Content */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

            {/* Category Tabs + Count */}
            <div className="flex flex-wrap items-center gap-2 mb-7">
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat;
                const cfg = cat !== "All" ? categoryConfig[cat] : null;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-150 ${
                      isActive
                        ? "bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 shadow-sm"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
                    }`}
                  >
                    {cfg && <span className="text-sm">{cfg.icon}</span>}
                    {cat}
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md ${
                      isActive ? "bg-white/20 dark:bg-zinc-900/20" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
                    }`}>
                      {cat === "All" ? notices.length : notices.filter((n) => n.category === cat).length}
                    </span>
                  </button>
                );
              })}
              <div className="ml-auto text-sm text-zinc-400 dark:text-zinc-500 font-medium">
                {filteredNotices.length} of {notices.length} shown
              </div>
            </div>

            {/* Empty State */}
            {filteredNotices.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-20 h-20 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-4xl mb-5 shadow-inner">
                  📭
                </div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">No announcements found</h3>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-xs leading-relaxed">
                  {searchQuery
                    ? `No results for "${searchQuery}". Try a different keyword.`
                    : "No announcements in this category yet. Create one to get started!"}
                </p>
                <Link
                  href="/notices/new"
                  className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl shadow-md transition-all hover:shadow-lg"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                  </svg>
                  Create Announcement
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredNotices.map((notice) => {
                  const isUrgent = notice.priority === "Urgent";
                  const cfg = categoryConfig[notice.category] || categoryConfig.General;
                  const isNew = isNewNotice(notice.createdAt);

                  return (
                    <article
                      key={notice.id}
                      className={`card-hover group relative flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border ${
                        isUrgent
                          ? "border-red-200 dark:border-red-800/60 shadow-sm shadow-red-500/5"
                          : "border-zinc-200/80 dark:border-zinc-800/60 shadow-sm shadow-zinc-500/5"
                      } hover:shadow-xl ${isUrgent ? "hover:shadow-red-500/10 hover:border-red-300 dark:hover:border-red-700/80" : "hover:shadow-zinc-500/10 hover:border-indigo-300/60 dark:hover:border-indigo-700/40"}`}
                    >
                      {/* Urgent top stripe */}
                      {isUrgent && (
                        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-red-400 via-rose-500 to-orange-400" />
                      )}

                      {/* Image */}
                      {notice.image && (
                        <div className="relative w-full aspect-[16/9] overflow-hidden bg-zinc-100 dark:bg-zinc-950">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={notice.image}
                            alt={notice.title}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                            loading="lazy"
                          />
                          {/* Image overlay gradient for categories */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
                          {/* Floating category badge over image */}
                          <div className="absolute bottom-3 left-3">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border backdrop-blur-sm ${cfg.color}`}>
                              {cfg.icon} {notice.category}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Body */}
                      <div className="flex-1 flex flex-col p-5">
                        {/* Top row: category (if no image) + badges */}
                        <div className="flex items-start justify-between gap-2 mb-3">
                          {!notice.image ? (
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border ${cfg.color}`}>
                              {cfg.icon} {notice.category}
                            </span>
                          ) : (
                            <span />
                          )}

                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            {isNew && (
                              <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800/50 uppercase tracking-wide">
                                New
                              </span>
                            )}
                            {isUrgent && (
                              <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded-md bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-800/50 uppercase tracking-wide">
                                <span className="relative flex h-1.5 w-1.5">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
                                </span>
                                Urgent
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Title */}
                        <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-50 leading-snug tracking-tight mb-2.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2">
                          {notice.title}
                        </h2>

                        {/* Body snippet */}
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed flex-1 line-clamp-3 mb-4">
                          {notice.body}
                        </p>

                        {/* Footer */}
                        <div className="flex items-center justify-between pt-3.5 border-t border-zinc-100 dark:border-zinc-800/70">
                          <div className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-medium">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {formatDate(notice.publishDate)}
                          </div>

                          <div className="flex items-center gap-1">
                            <Link
                              href={`/notices/${notice.id}/edit`}
                              className="p-2 rounded-lg text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-all"
                              title="Edit"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </Link>
                            <button
                              onClick={() => handleDeleteClick(notice.id, notice.title)}
                              className="p-2 rounded-lg text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all"
                              title="Delete"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </main>

          {/* Footer */}
          <footer className="mt-16 border-t border-zinc-200/60 dark:border-zinc-800/60 bg-white/50 dark:bg-zinc-900/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs">
                  📋
                </div>
                <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                  Notice<span className="text-indigo-500">Board</span>
                </span>
              </div>
              <p className="text-xs text-zinc-400 dark:text-zinc-600">
                Official campus announcement portal · {new Date().getFullYear()}
              </p>
            </div>
          </footer>
        </div>

        <DeleteModal
          isOpen={isDeleteOpen}
          noticeTitle={noticeToDelete?.title || ""}
          onConfirm={handleDeleteConfirm}
          onCancel={() => { setIsDeleteOpen(false); setNoticeToDelete(null); }}
          deleting={deleting}
        />
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps = async () => {
  try {
    const notices = await prisma.notice.findMany({
      orderBy: [
        { priority: "desc" },
        { createdAt: "desc" },
      ],
    });
    return {
      props: {
        notices: notices.map((notice) => ({
          ...notice,
          publishDate: notice.publishDate.toISOString(),
          createdAt: notice.createdAt.toISOString(),
        })),
      },
    };
  } catch (error) {
    console.error("getServerSideProps error:", error);
    return { props: { notices: [] } };
  }
};
