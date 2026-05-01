"use client";

import { useEffect, useState } from "react";
import { resourcesFeedbackService } from "@/lib/services/resources-feedback.service";
import { useAuth } from "@/lib/auth";

type Props = {
  resourceId: string;
};

export default function ResourceRating({ resourceId }: Props) {
  const { user } = useAuth();

  const [rating, setRating] = useState(0);
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user?.id) return;

    const load = async () => {
      const userRating = await resourcesFeedbackService.getUserRating(resourceId, user.id);
      if (userRating) setRating(userRating.rating);

      const ratings = await resourcesFeedbackService.getRatings(resourceId);
      setCount(ratings.length);

      if (ratings.length > 0) {
        const avg = ratings.reduce((acc, r) => acc + r.rating, 0) / ratings.length;
        setAverage(avg);
      }
    };

    load();
  }, [resourceId, user]);

  const handleRate = async (value: number) => {
    if (!user?.id) return;

    setLoading(true);

    try {
      if (rating === 0) {
        await resourcesFeedbackService.addRating(resourceId, user.id, value);
      } else {
        await resourcesFeedbackService.updateRating(resourceId, user.id, value);
      }

      setRating(value);

      const ratings = await resourcesFeedbackService.getRatings(resourceId);
      setCount(ratings.length);
      const avg = ratings.reduce((acc, r) => acc + r.rating, 0) / ratings.length;
      setAverage(avg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            disabled={loading}
            onClick={() => handleRate(star)}
            className="text-xl transition"
          >
            <span
              className={
                star <= rating ? "text-[#FBBF24]" : "text-[#CBD5F5]"
              }
            >
              ★
            </span>
          </button>
        ))}
      </div>

      <div className="text-sm text-[#64748B]">
        {average.toFixed(1)} / 5 ({count} avis)
      </div>
    </div>
  );
}