import Head from "next/head";
import Link from "next/link";
import NoticeForm from "@/components/NoticeForm";

export default function NewNoticePage() {
  return (
    <>
      <Head>
        <title>Create Notice — Notice Board</title>
        <meta name="description" content="Create a new campus announcement on the Notice Board." />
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
                id="back-to-home-new"
              >
                <span className="group-hover:-translate-x-0.5 transition-transform">←</span> Back to Dashboard
              </Link>
              
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                  Create Announcement
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
                  Fill in the details below to publish a new notice to the board.
                </p>
              </div>
            </div>

            {/* Notice Form */}
            <NoticeForm mode="create" />
          </div>
        </div>
      </div>
    </>
  );
}

