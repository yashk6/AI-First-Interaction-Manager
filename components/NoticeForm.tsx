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
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const handlePrioritySelect = (p: string) => {
    setForm((prev) => ({ ...prev, priority: p }));
    setErrors((prev) => ({ ...prev, priority: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSubmitting(true);
    setServerError("");

    const url =
      mode === "edit"
        ? `/api/notices/${initialData?.id}`
        : "/api/notices";
    const method = mode === "edit" ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          publishDate: new Date(form.publishDate).toISOString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Something went wrong.");
        setSubmitting(false);
        return;
      }
      router.push("/");
    } catch {
      setServerError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {serverError && (
        <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-xl text-red-700 dark:text-red-400 text-sm" role="alert">
          <span className="text-lg">⚠️</span>
          <span className="font-medium">{serverError}</span>
        </div>
      )}

      {/* Title */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Notice Title <span className="text-red-500 font-bold">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g., Mid-term Exam Schedule"
          className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
            errors.title ? "border-red-500 focus:ring-red-500/20 focus:border-red-500" : "border-zinc-200 dark:border-zinc-800"
          }`}
        />
        {errors.title && <p className="text-red-500 text-xs font-medium mt-1 flex items-center gap-1"><span>⚠️</span> {errors.title}</p>}
      </div>

      {/* Body */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="body" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Notice Body <span className="text-red-500 font-bold">*</span>
        </label>
        <textarea
          id="body"
          name="body"
          value={form.body}
          onChange={handleChange}
          placeholder="Write the full announcement contents here..."
          rows={5}
          className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-y ${
            errors.body ? "border-red-500 focus:ring-red-500/20 focus:border-red-500" : "border-zinc-200 dark:border-zinc-800"
          }`}
        />
        {errors.body && <p className="text-red-500 text-xs font-medium mt-1 flex items-center gap-1"><span>⚠️</span> {errors.body}</p>}
      </div>

      {/* Category & Priority Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Category */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="category" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            Category <span className="text-red-500 font-bold">*</span>
          </label>
          <div className="relative">
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none ${
                errors.category ? "border-red-500 focus:ring-red-500/20 focus:border-red-500" : "border-zinc-200 dark:border-zinc-800"
              }`}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-zinc-400 dark:text-zinc-600">
              ▼
            </div>
          </div>
          {errors.category && <p className="text-red-500 text-xs font-medium mt-1">⚠️ {errors.category}</p>}
        </div>

        {/* Priority */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            Priority <span className="text-red-500 font-bold">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            {PRIORITIES.map((p) => {
              const isUrgent = p === "Urgent";
              const isSelected = form.priority === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => handlePrioritySelect(p)}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition-all font-medium text-sm ${
                    isSelected
                      ? isUrgent
                        ? "border-red-500 bg-red-50/50 dark:bg-red-950/20 text-red-700 dark:text-red-400"
                        : "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400"
                      : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-500 dark:text-zinc-400"
                  }`}
                >
                  <span className="text-base">{isUrgent ? "🔴" : "🟢"}</span>
                  {p}
                </button>
              );
            })}
          </div>
          {errors.priority && <p className="text-red-500 text-xs font-medium mt-1">⚠️ {errors.priority}</p>}
        </div>
      </div>

      {/* Publish Date */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="publishDate" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Publish Date <span className="text-red-500 font-bold">*</span>
        </label>
        <input
          id="publishDate"
          name="publishDate"
          type="date"
          value={form.publishDate}
          onChange={handleChange}
          className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
            errors.publishDate ? "border-red-500 focus:ring-red-500/20 focus:border-red-500" : "border-zinc-200 dark:border-zinc-800"
          }`}
        />
        {errors.publishDate && <p className="text-red-500 text-xs font-medium mt-1">⚠️ {errors.publishDate}</p>}
      </div>

      {/* Image URL & Preview */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="image" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Image URL <span className="text-zinc-400 dark:text-zinc-500 font-normal">(optional)</span>
        </label>
        <input
          id="image"
          name="image"
          type="url"
          value={form.image}
          onChange={handleChange}
          placeholder="https://images.unsplash.com/photo-..."
          className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
        />
        
        {/* Live Preview */}
        {form.image && form.image.trim() !== "" && (
          <div className="mt-3 p-3 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-150 dark:border-zinc-800 rounded-xl overflow-hidden">
            <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-600 mb-2">Live Image Preview:</p>
            <div className="relative aspect-video max-h-48 w-full rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.image}
                alt="Form Preview"
                className="object-cover w-full h-full"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
              <span className="absolute text-xs text-zinc-400 dark:text-zinc-600 pointer-events-none">Invalid image URL or unable to load</span>
            </div>
          </div>
        )}
      </div>

      {/* Form Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-900">
        <button
          type="button"
          className="px-5 py-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-100 hover:bg-zinc-200/80 dark:bg-zinc-900 dark:hover:bg-zinc-850 rounded-xl transition-all active:scale-98 disabled:opacity-50"
          onClick={() => router.push("/")}
          disabled={submitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-xl active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
          id={mode === "create" ? "create-notice-btn" : "update-notice-btn"}
          disabled={submitting}
        >
          {submitting ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              {mode === "create" ? "Creating..." : "Saving..."}
            </>
          ) : mode === "create" ? (
            "✨ Create Announcement"
          ) : (
            "💾 Save Changes"
          )}
        </button>
      </div>
    </form>
  );
}
