"use client";

import { useEffect, useState, useCallback } from "react";
import { resourcesFeedbackService, type Comment } from "@/lib/services/resources-feedback.service";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

type Props = {
  resourceId: string;
};

export default function ResourceComments({ resourceId }: Props) {
  const { user } = useAuth();

  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const loadComments = useCallback(async () => {
    const data = await resourcesFeedbackService.getComments(resourceId);
    setComments(data);
  }, [resourceId]);

  useEffect(() => {
    const init = async () => {
      await loadComments();
    };
    init();
  }, [loadComments]);

  const handleAdd = async () => {
    if (!user?.id || !content.trim()) return;

    setLoading(true);

    try {
      await resourcesFeedbackService.addComment(resourceId, user.id, content);
      setContent("");
      await loadComments();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user?.id) return;

    await resourcesFeedbackService.deleteComment(id, user.id);
    setComments((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="flex flex-col gap-4 mt-6">
      <h3 className="text-lg font-bold text-[#0F172A]">Commentaires</h3>

      {/* Add comment */}
      <div className="flex flex-col gap-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Ajouter un commentaire..."
          className="w-full border border-[#E2E8F0] rounded-xl p-3 text-sm outline-none focus:border-[#38BDF8]"
        />
        <Button onClick={handleAdd} disabled={loading}>
          Publier
        </Button>
      </div>

      {/* List */}
      <div className="flex flex-col gap-3">
        {comments.map((c) => (
          <div
            key={c.id}
            className="p-3 border border-[#E2E8F0] rounded-xl bg-white"
          >
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm font-semibold">
                {c.profiles?.full_name || "Utilisateur"}
              </span>
              {user?.id === c.user_id && (
                <button
                  onClick={() => handleDelete(c.id)}
                  className="text-xs text-red-500"
                >
                  Supprimer
                </button>
              )}
            </div>
            <p className="text-sm text-[#475569]">{c.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}