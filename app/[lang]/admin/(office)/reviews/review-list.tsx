"use client";

import { officeLink, SaveMessage, useOfficeAction } from "@/components/office-form";
import type { Dictionary } from "@/content/en";
import { hideReview } from "@/lib/data/office-save";
import type { OfficeReview } from "@/lib/data/office-types";

type Props = { reviews: OfficeReview[]; names: Partial<Record<string, string>>; t: Dictionary["admin"] };

export function ReviewList({ reviews, names, t }: Props) {
  const { busy, result, run } = useOfficeAction();
  if (reviews.length === 0) return <p>{t.reviews.none}</p>;

  return (
    <>
      <SaveMessage result={result} t={t} />
      <ul className="max-w-3xl divide-y divide-forest/15 border-y border-forest/15">
        {reviews.map((review) => (
          <li key={review.id} className="flex items-start justify-between gap-6 py-4">
            <div className="min-w-0">
              <p className="font-semibold">
                {names[review.butlerId]} <span className="text-bronze">★ {review.stars}</span>
              </p>
              <p className="mt-1 leading-7 wrap-anywhere">{review.comment}</p>
              <p className="text-sm text-forest-soft">
                {review.author}
                {review.hidden && <span className="font-medium text-bronze"> ({t.reviews.hidden})</span>}
              </p>
            </div>
            <button type="button" disabled={busy} onClick={() => run(() => hideReview(review.id, !review.hidden))} className={`${officeLink} shrink-0`}>
              {review.hidden ? t.reviews.show : t.reviews.hide}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
