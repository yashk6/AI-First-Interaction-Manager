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

export default function Home({ notices: initialNotices }: HomeProps) {
  const router = useRouter();
  
  // Local state for notices, search, filtering, and delete modal
  const [notices, setNotices] = useState<Notice[]>(initialNotices);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  
  // Delete modal state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [noticeToDelete, setNoticeToDelete] = useState<{ id: number; title: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Sync props to state if props update (e.g. after router.replace)
  React.useEffect(() => {
    setNotices(initialNotices);
  }, [initialNotices]);

  // Handle category and search filtering in frontend
  const filteredNotices = notices.filter((notice) => {
    const matchesCategory =
      selectedCategory === "All" || notice.category === selectedCategory;
    const matchesSearch =
      notice.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notice.body.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Format date helper (e.g., Oct 24, 2026)
  const formatDate = (dateString: string) => {
    try {
      const options: Intl.DateTimeFormatOptions = {
        year: "numeric",
        month: "short",
        day: "numeric",
      };
      return new Date(dateString).toLocaleDateString(undefined, options);
    } catch {
      return dateString;
    }
  };

  // Open delete confirmation modal
  const handleDeleteClick = (id: number, title: string) => {
    setNoticeToDelete({ id, title });
    setIsDeleteOpen(true);
  };

  // Confirm delete
  const handleDeleteConfirm = async () => {
    if (!noticeToDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/notices/${noticeToDelete.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        // Optimistically update state
        setNotices((prev) => prev.filter((n) => n.id !== noticeToDelete.id));
        setIsDeleteOpen(false);
        setNoticeToDelete(null);
        // Refresh page to keep server state aligned
        router.replace(router.asPath);
      } else {
        alert("Failed to delete notice. Please try again.");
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
        <meta
          name="description"
          content="View the latest announcements, events, and exam schedules on our responsive notice board."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans transition-colors duration-300">
        
        {/* Glow Top Accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-violet-600 to-fuchsia-500" />

        {/* Glassmorphic Navbar / Header */}
        <header className="sticky top-0 z-40 w-full border-b border-zinc-200/50 dark:border-zinc-800/50 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 group">
              <span className="text-2xl">📋</span>
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent group-hover:from-indigo-500 group-hover:to-violet-500 transition-all">
                NoticeBoard
              </span>
            </Link>
            <Link
              href="/notices/new"
              id="new-notice-link"
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 rounded-xl shadow-md shadow-indigo-500/10 hover:shadow-lg transition-all active:scale-98"
            >
              <span>➕</span> Add Notice
            </Link>
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative overflow-hidden py-12 md:py-16 bg-white dark:bg-zinc-900 border-b border-zinc-200/60 dark:border-zinc-800/60">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/5 via-transparent to-transparent pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center md:text-left flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <div className="max-w-2xl">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 mb-3 bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-950 dark:from-white dark:to-zinc-350 bg-clip-text">
                Campus Announcement Board
              </h1>
              <p className="text-zinc-500 dark:text-zinc-400 text-base sm:text-lg leading-relaxed">
                Stay updated with official academic exam calendars, student group events, and general announcements. Filter by category or search instantly.
              </p>
            </div>
            
            {/* Search Input */}
            <div className="w-full md:max-w-md">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search announcements..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-zinc-250 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-900 transition-all placeholder-zinc-400 dark:placeholder-zinc-600"
                />
                <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-zinc-400">
                  🔍
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Dashboard Grid / Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          
          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-zinc-200 dark:border-zinc-800 pb-4">
            {["All", "Exam", "Event", "General"].map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4.5 py-2 text-sm font-semibold rounded-xl transition-all ${
                    isActive
                      ? "bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-950 shadow-sm"
                      : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-150 dark:hover:bg-zinc-900/60"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
            <div className="ml-auto text-xs text-zinc-450 dark:text-zinc-550 font-medium">
              Showing {filteredNotices.length} of {notices.length} notices
            </div>
          </div>

          {/* Notices Grid */}
          {filteredNotices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl shadow-sm">
              <span className="text-5xl mb-4">📭</span>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">No announcements found</h3>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1 max-w-sm">
                Try adjusting your search query, selecting another category, or add a new notice to get started.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNotices.map((notice) => {
                const isUrgent = notice.priority === "Urgent";
                
                // Color mapping for category badges
                const categoryStyles: Record<string, string> = {
                  Exam: "bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/50",
                  Event: "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50",
                  General: "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-800",
                };

                return (
                  <article
                    key={notice.id}
                    className={`relative flex flex-col overflow-hidden bg-white dark:bg-zinc-900 border rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group ${
                      isUrgent
                        ? "border-red-200 dark:border-red-900/60 shadow-sm shadow-red-500/5 hover:border-red-400 dark:hover:border-red-500/80"
                        : "border-zinc-200 dark:border-zinc-800/80 hover:border-indigo-500/50 dark:hover:border-indigo-500/40"
                    }`}
                  >
                    {/* Notice Image (if present) */}
                    {notice.image && (
                      <div className="relative aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={notice.image}
                          alt={notice.title}
                          className="object-cover w-full h-full group-hover:scale-103 transition-transform duration-500"
                          loading="lazy"
                        />
                      </div>
                    )}

                    {/* Notice Info Body */}
                    <div className="flex-1 p-5 flex flex-col">
                      
                      {/* Badges Header */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${categoryStyles[notice.category] || categoryStyles.General}`}>
                          {notice.category}
                        </span>
                        
                        {isUrgent && (
                          <span className="flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold text-red-600 dark:text-red-400 bg-red-55/70 dark:bg-red-950/20 border border-red-200/50 dark:border-red-900/50 rounded-full">
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-600"></span>
                            </span>
                            Urgent
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 tracking-tight leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mb-2 break-words">
                        {notice.title}
                      </h2>

                      {/* Content Body Snippet */}
                      <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed mb-6 break-words whitespace-pre-line flex-1 line-clamp-3">
                        {notice.body}
                      </p>

                      {/* Card Footer */}
                      <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-zinc-800 text-xs font-medium text-zinc-400 dark:text-zinc-550">
                        <span className="flex items-center gap-1">
                          📅 {formatDate(notice.publishDate)}
                        </span>
                        
                        {/* CRUD Card Actions */}
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/notices/${notice.id}/edit`}
                            className="p-1.5 text-zinc-500 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                            title="Edit Announcement"
                          >
                            ✏️
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDeleteClick(notice.id, notice.title)}
                            className="p-1.5 text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                            title="Delete Announcement"
                          >
                            🗑️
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

        {/* Delete Confirmation Modal */}
        <DeleteModal
          isOpen={isDeleteOpen}
          noticeTitle={noticeToDelete?.title || ""}
          onConfirm={handleDeleteConfirm}
          onCancel={() => {
            setIsDeleteOpen(false);
            setNoticeToDelete(null);
          }}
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
    console.error("Error loading notices in getServerSideProps:", error);
    return {
      props: {
        notices: [],
      },
    };
  }
};

