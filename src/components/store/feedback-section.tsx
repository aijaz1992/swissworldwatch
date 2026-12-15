"use client";

import { submitFeedback, type FormState } from "@/actions/store";
import { SubmitButton } from "@/components/store/submit-button";
import { useActionState } from "react";

type Review = { id: string; author: string; rating: number; body: string };

export function FeedbackSection({ reviews }: { reviews: Review[] }) {
  const [state, action] = useActionState<FormState, FormData>(submitFeedback, {});

  return (
    <section id="feedback" className="scroll-mt-24 bg-ink text-white">
      <div className="mx-auto max-w-[1240px] px-4 py-16 lg:py-20">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#d4b06a]">Your experience matters</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Real moments. Real experiences.</h2>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-white/75">Every watch that leaves the desk is a product record someone ordered. If you bought from us, tell us how it went.</p>

        {reviews.length > 0 && (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review, index) => (
              <li key={review.id} className="border border-white/10 bg-white/5 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d4b06a]">
                  {String(index + 1).padStart(2, "0")} / customer story
                </p>
                <p className="mt-3 text-sm tracking-wide text-[#d4b06a]">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
                <p className="mt-3 text-base leading-7 text-white/85">{review.body}</p>
                <p className="mt-4 text-sm font-medium text-white">{review.author}</p>
              </li>
            ))}
          </ul>
        )}

        <form action={action} className="mt-12 grid max-w-2xl gap-4 border border-white/10 bg-white/5 p-6">
          <h3 className="text-xl font-semibold">Share feedback</h3>
          {state.error && <p role="alert" className="text-sm text-red-300">{state.error}</p>}
          {state.ok && <p className="text-sm text-emerald-300">Thank you. Your note is on the page.</p>}
          <label className="block text-sm">
            <span className="mb-1 block text-white/80">Name</span>
            <input className="input text-ink" name="author" required maxLength={80} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-white/80">Rating</span>
            <select className="input text-ink" name="rating" defaultValue="5">
              <option value="5">5 — excellent</option>
              <option value="4">4 — good</option>
              <option value="3">3 — okay</option>
              <option value="2">2 — poor</option>
              <option value="1">1 — bad</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-white/80">Your experience</span>
            <textarea className="input min-h-28 text-ink" name="body" required minLength={12} maxLength={800} rows={4} />
          </label>
          <SubmitButton className="btn-sky w-fit" pendingLabel="Sending…">
            Send feedback
          </SubmitButton>
        </form>
      </div>
    </section>
  );
}
