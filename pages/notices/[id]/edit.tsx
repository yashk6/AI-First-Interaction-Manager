import Head from "next/head";
import Link from "next/link";
import { GetServerSideProps } from "next";
import { prisma } from "@/lib/prisma";
import NoticeForm from "@/components/NoticeForm";

interface EditNoticePageProps {
  notice: {
    id: number;
    title: string;
    body: string;
    category: string;
    priority: string;
    publishDate: string;
    image: string | null;
  };
}

export default function EditNoticePage({ notice }: EditNoticePageProps) {
  return (
    <>
      <Head>
        <title>Edit Notice — NoticeBoard</title>
        <meta name="description" content="Edit an existing announcement on the Notice Board." />
      </Head>

      <div className="min-h-screen bg-[#f8f9fc] dark:bg-[#09090b] font-sans">
        {/* Top gradient bar */}
        <div className="h-[3px] w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />

        {/* Minimal header */}
        <header className="border-b border-zinc-200/70 dark:border-zinc-800/70 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group" id="back-to-home-edit">
              <svg className="w-4 h-4 text-zinc-400 dark:text-zinc-600 group-hover:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                Dashboard
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs">
                📋
              </div>
              <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                Notice<span className="text-indigo-600 dark:text-indigo-400">Board</span>
              </span>
            </div>
          </div>
        </header>

        {/* Main Form Area */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
          {/* Page title */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-800/50 text-amber-700 dark:text-amber-400 text-xs font-semibold mb-4">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Editing Notice
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
              Update Announcement
            </h1>
            <p className="mt-2 text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed">
              Modify the details below to update the published notice on the campus board.
            </p>
          </div>

          {/* Form Card */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/60 rounded-2xl shadow-sm p-6 sm:p-8">
            <NoticeForm
              mode="edit"
              initialData={{
                id: notice.id,
                title: notice.title,
                body: notice.body,
                category: notice.category,
                priority: notice.priority,
                publishDate: notice.publishDate.substring(0, 10),
                image: notice.image ?? "",
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const id = parseInt(context.params?.id as string, 10);
  if (isNaN(id)) return { notFound: true };

  const notice = await prisma.notice.findUnique({ where: { id } });
  if (!notice) return { notFound: true };

  return {
    props: {
      notice: {
        ...notice,
        publishDate: notice.publishDate.toISOString(),
        createdAt: notice.createdAt.toISOString(),
      },
    },
  };
};
