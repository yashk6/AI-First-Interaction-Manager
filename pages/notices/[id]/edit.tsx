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
        <title>Edit Announcement — Notice Board</title>
        <meta name="description" content="Edit an existing announcement on the Notice Board." />
      </Head>

      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans transition-colors duration-300 flex flex-col">
        
        {/* Glow Accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-violet-600 to-fuchsia-500" />

        {/* Form Container */}
        <div className="flex-1 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
          <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-xl p-8 relative overflow-hidden">
            
            {/* Background design glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />

            {/* Header / Back action */}
            <div className="flex flex-col gap-4 mb-8">
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-sm font-semibold text-zinc-500 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 transition-colors w-fit group"
                id="back-to-home-edit"
              >
                <span className="group-hover:-translate-x-0.5 transition-transform">←</span> Back to Dashboard
              </Link>
              
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                  Edit Announcement
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
                  Modify the details below to update the published notice.
                </p>
              </div>
            </div>

            {/* Notice Form */}
            <NoticeForm
              mode="edit"
              initialData={{
                id: notice.id,
                title: notice.title,
                body: notice.body,
                category: notice.category,
                priority: notice.priority,
                publishDate: notice.publishDate.substring(0, 10), // "YYYY-MM-DD"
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

  if (isNaN(id)) {
    return { notFound: true };
  }

  const notice = await prisma.notice.findUnique({ where: { id } });

  if (!notice) {
    return { notFound: true };
  }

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
