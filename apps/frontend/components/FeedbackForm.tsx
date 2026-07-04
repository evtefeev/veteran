"use client";

import React, { useState } from "react";
import { ThumbsUp, ThumbsDown, Send, CheckCircle2 } from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface FeedbackFormProps {
  benefitId: string;
}

export default function FeedbackForm({ benefitId }: FeedbackFormProps) {
  const [isHelpful, setIsHelpful] = useState<boolean | null>(null);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isHelpful === null) return;

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          benefitId,
          isHelpful,
          comment: comment.trim() || undefined,
        }),
      });

      if (res.ok) {
        setSubmitted(true);
      }
    } catch (err) {
      console.error("Failed to submit feedback", err);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="p-6 rounded-xl border border-primary/20 bg-primary/5 flex items-center space-x-3 text-primary-light">
        <CheckCircle2 className="h-6 w-6 flex-shrink-0" />
        <div>
          <h4 className="font-bold text-sm">Дякуємо за відгук!</h4>
          <p className="text-xs text-zinc-400 mt-0.5">Ваша відповідь допомагає нам покращувати якість матеріалів.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-xl border border-card-border bg-card/25 space-y-4">
      <h4 className="font-bold text-zinc-200">Чи була ця стаття корисною для вас?</h4>
      
      {isHelpful === null ? (
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setIsHelpful(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-zinc-900 border border-card-border hover:bg-zinc-800 text-sm text-zinc-300 hover:text-white transition-all focus:outline-none"
          >
            <ThumbsUp className="h-4 w-4 text-green-500" />
            <span>Так, допомогла</span>
          </button>
          <button
            onClick={() => setIsHelpful(false)}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-zinc-900 border border-card-border hover:bg-zinc-800 text-sm text-zinc-300 hover:text-white transition-all focus:outline-none"
          >
            <ThumbsDown className="h-4 w-4 text-red-500" />
            <span>Ні, залишились питання</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs text-zinc-400 block">
              {isHelpful ? "Що саме вам сподобалось або як можна покращити статтю?" : "Опишіть, будь ласка, що саме залишилось незрозумілим:"}
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Ваш коментар..."
              className="w-full p-3 bg-zinc-900 border border-card-border focus:border-primary rounded-lg text-sm text-zinc-300 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsHelpful(null)}
              className="text-xs text-zinc-500 hover:text-zinc-300 focus:outline-none"
            >
              Змінити оцінку
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center space-x-1.5 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
            >
              {loading ? "Надсилання..." : "Надіслати відгук"}
              <Send className="h-3 w-3" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
