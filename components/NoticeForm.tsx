import React, { useState } from "react";
import { useRouter } from "next/router";

interface NoticeFormProps {
  initialData?: {
    id?: number;
    title: string;
    body: string;
    category: string;
    priority: string;
    publishDate: string;
    image?: string | null;
  };
  mode: "create" | "edit";
}

const CATEGORIES = ["Exam", "Event", "General"];
const PRIORITIES = ["Normal", "Urgent"];

const categoryIcons: Record<string, string> = {
  Exam: "📝",
  Event: "🎉",
  General: "📌",
};

export default function NoticeForm({ initialData, mode }: NoticeFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: initialData?.title ?? "",
    body: initialData?.body ?? "",
    category: initialData?.category ?? "General",
    priority: initialData?.priority ?? "Normal",
    publishDate: initialData?.publishDate ?? "",
    image: initialData?.image ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [imgError, setImgError] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = "Title is required.";
    if (!form.body.trim()) errs.body = "Body is required.";
    if (!CATEGORIES.includes(form.category)) errs.category = "Invalid category.";
    if (!PRIORITIES.includes(form.priority)) errs.priority = "Invalid priority.";
    if (!form.publishDate) errs.publishDate = "Publish date is required.";
    return errs;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    if (name === "image") setImgError(false);
  };

  const handlePriority = (p: string) => {
    setForm((prev) => ({ ...prev, priority: p }));
    setErrors((prev) => ({ ...prev, priority: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    setServerError("");

    const url = mode === "edit" ? `/api/notices/${initialData?.id}` : "/api/notices";
    const method = mode === "edit" ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, publishDate: new Date(form.publishDate).toISOString() }),
      });
      const data = await res.json();
      if (!res.ok) { setServerError(data.error || "Something went wrong."); setSubmitting(false); return; }
      router.push("/");
    } catch {
      setServerError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Server error */}
      {serverError && (
        <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/50 rounded-xl text-sm" role="alert">
          <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-red-700 dark:text-red-400 font-medium">{serverError}</p>
        </div>
      )}

      {/* Title */}
      <div className="space-y-1.5">
        <label htmlFor="title" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Notice Title <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g., Mid-term Examination Schedule"
          className={`w-full px-4 py-3 rounded-xl border text-sm bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:bg-white dark:focus:bg-zinc-900 transition-all ${
            errors.title
              ? "border-red-400 dark:border-red-700 focus:ring-red-500/15"
              : "border-zinc-200 dark:border-zinc-800 focus:ring-indigo-500/20 focus:border-indigo-400"
          }`}
        />
        {errors.title && (
          <p className="text-red-500 dark:text-red-400 text-xs font-medium flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
            {errors.title}
          </p>
        )}
      </div>

      {/* Body */}
      <div className="space-y-1.5">
        <label htmlFor="body" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Notice Body <span className="text-red-500">*</span>
        </label>
        <textarea
          id="body"
          name="body"
          value={form.body}
          onChange={handleChange}
          placeholder="Write the full details of this announcement..."
          rows={5}
          className={`w-full px-4 py-3 rounded-xl border text-sm bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:bg-white dark:focus:bg-zinc-900 transition-all resize-y ${
            errors.body
              ? "border-red-400 dark:border-red-700 focus:ring-red-500/15"
              : "border-zinc-200 dark:border-zinc-800 focus:ring-indigo-500/20 focus:border-indigo-400"
          }`}
        />
        {errors.body && (
          <p className="text-red-500 dark:text-red-400 text-xs font-medium flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
            {errors.body}
          </p>
        )}
      </div>

      {/* Category & Priority Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Category */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            Category <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => { setForm((p) => ({ ...p, category: cat })); setErrors((p) => ({ ...p, category: "" })); }}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 text-xs font-semibold transition-all ${
                  form.category === cat
                    ? cat === "Exam"
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400"
                      : cat === "Event"
                      ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400"
                      : "border-zinc-500 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                    : "border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700"
                }`}
              >
                <span className="text-lg">{categoryIcons[cat]}</span>
                {cat}
              </button>
            ))}
          </div>
          {errors.category && <p className="text-red-500 dark:text-red-400 text-xs font-medium">{errors.category}</p>}
        </div>

        {/* Priority */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            Priority <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2 h-[calc(100%-1.75rem)]">
            {PRIORITIES.map((p) => {
              const isUrgent = p === "Urgent";
              const isSelected = form.priority === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => handlePriority(p)}
                  className={`flex flex-col items-center justify-center gap-1.5 p-4 rounded-xl border-2 text-sm font-semibold transition-all ${
                    isSelected
                      ? isUrgent
                        ? "border-red-500 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400"
                        : "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400"
                      : "border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700"
                  }`}
                >
                  <span className="text-xl">{isUrgent ? "🔴" : "🟢"}</span>
                  {p}
                </button>
              );
            })}
          </div>
          {errors.priority && <p className="text-red-500 dark:text-red-400 text-xs font-medium">{errors.priority}</p>}
        </div>
      </div>

      {/* Publish Date */}
      <div className="space-y-1.5">
        <label htmlFor="publishDate" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Publish Date <span className="text-red-500">*</span>
        </label>
        <input
          id="publishDate"
          name="publishDate"
          type="date"
          value={form.publishDate}
          onChange={handleChange}
          className={`w-full px-4 py-3 rounded-xl border text-sm bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:bg-white dark:focus:bg-zinc-900 transition-all ${
            errors.publishDate
              ? "border-red-400 dark:border-red-700 focus:ring-red-500/15"
              : "border-zinc-200 dark:border-zinc-800 focus:ring-indigo-500/20 focus:border-indigo-400"
          }`}
        />
        {errors.publishDate && <p className="text-red-500 dark:text-red-400 text-xs font-medium">{errors.publishDate}</p>}
      </div>

      {/* Image URL */}
      <div className="space-y-1.5">
        <label htmlFor="image" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Image URL{" "}
          <span className="text-zinc-400 dark:text-zinc-500 font-normal">(optional)</span>
        </label>
        <input
          id="image"
          name="image"
          type="url"
          value={form.image}
          onChange={handleChange}
          placeholder="https://images.unsplash.com/..."
          className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 text-sm bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 focus:bg-white dark:focus:bg-zinc-900 transition-all"
        />

        {/* Image Preview */}
        {form.image && form.image.trim() !== "" && !imgError && (
          <div className="mt-3 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950">
            <p className="text-xs font-medium text-zinc-400 dark:text-zinc-600 px-3 pt-2.5 pb-1.5 border-b border-zinc-200 dark:border-zinc-800">
              Image Preview
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={form.image}
              alt="Preview"
              className="w-full max-h-48 object-cover"
              onError={() => setImgError(true)}
            />
          </div>
        )}
      </div>

      {/* Submit row */}
      <div className="flex items-center justify-end gap-3 pt-5 border-t border-zinc-100 dark:border-zinc-800/70">
        <button
          type="button"
          onClick={() => router.push("/")}
          disabled={submitting}
          className="px-5 py-2.5 text-sm font-semibold text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-xl transition-all disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          id={mode === "create" ? "create-notice-btn" : "update-notice-btn"}
          disabled={submitting}
          className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 rounded-xl shadow-md shadow-indigo-500/20 hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2 active:scale-[0.98]"
        >
          {submitting ? (
            <>
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              {mode === "create" ? "Publishing..." : "Saving..."}
            </>
          ) : mode === "create" ? (
            "✨ Publish Notice"
          ) : (
            "💾 Save Changes"
          )}
        </button>
      </div>
    </form>
  );
}
