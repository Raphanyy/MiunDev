import { useState } from "react";
import { Star, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface ReviewFormProps {
  businessId: number;
  onSuccess?: () => void;
  onCancel?: () => void;
  existingReview?: {
    id: number;
    rating: number;
    comment: string | null;
  } | null;
}

export function ReviewForm({ businessId, onSuccess, onCancel, existingReview }: ReviewFormProps) {
  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState(existingReview?.comment || "");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const submitReviewMutation = useMutation({
    mutationFn: async (data: { rating: number; comment?: string }) => {
      const response = await fetch(`/api/businesses/${businessId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Erro ao enviar avaliação');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Avaliação enviada!",
        description: "Sua avaliação foi salva com sucesso.",
      });
      
      // Reset form
      setRating(0);
      setComment("");
      
      // Invalidate reviews cache
      queryClient.invalidateQueries({ queryKey: [`/api/businesses/${businessId}/reviews`] });
      queryClient.invalidateQueries({ queryKey: [`/api/businesses/${businessId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/reviews/user`, businessId] });
      
      if (onSuccess) onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao enviar avaliação",
        description: error.message || "Tente novamente mais tarde.",
        variant: "destructive",
      });
    },
  });

  const deleteReviewMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/businesses/${businessId}/reviews`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Erro ao excluir avaliação');
      }
    },
    onSuccess: () => {
      toast({
        title: "Avaliação excluída!",
        description: "Sua avaliação foi removida com sucesso.",
      });
      
      // Reset form
      setRating(0);
      setComment("");
      
      // Refresh data
      queryClient.invalidateQueries({ queryKey: [`/api/businesses/${businessId}/reviews`] });
      queryClient.invalidateQueries({ queryKey: [`/api/businesses/${businessId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/reviews/user`, businessId] });
      
      if (onSuccess) onSuccess();
    },
    onError: (error) => {
      toast({
        title: "Erro ao excluir avaliação",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDelete = () => {
    deleteReviewMutation.mutate();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (rating === 0) {
      toast({
        title: "Avaliação obrigatória",
        description: "Selecione pelo menos 1 estrela para avaliar.",
        variant: "destructive",
      });
      return;
    }

    submitReviewMutation.mutate({
      rating,
      comment: comment.trim() || undefined,
    });
  };

  return (
    <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-6 border border-miun-border/30">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-orange-500/20 to-pink-500/20 rounded-full flex items-center justify-center">
          <MessageCircle className="w-5 h-5 text-orange-400" />
        </div>
        <h3 className="text-lg font-semibold text-white">
          {existingReview ? "Editar Avaliação" : "Nova avaliação"}
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Star Rating */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-miun-text-secondary">
            Avaliação *
          </label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="p-1 transition-transform hover:scale-110"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
              >
                <Star
                  className={`w-8 h-8 transition-colors ${
                    (hoverRating || rating) >= star
                      ? "text-yellow-400 fill-yellow-400"
                      : "text-gray-600"
                  }`}
                />
              </button>
            ))}
          </div>
          {rating > 0 && (
            <p className="text-orange-400 text-sm">
              {rating === 1 && "Muito ruim"}
              {rating === 2 && "Ruim"}
              {rating === 3 && "Regular"}
              {rating === 4 && "Bom"}
              {rating === 5 && "Excelente"}
            </p>
          )}
        </div>

        {/* Comment */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-miun-text-secondary">
            Comentário (opcional)
          </label>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Compartilhe sua experiência..."
            rows={4}
            className="bg-miun-background/50 border-miun-border/30 text-white placeholder:text-miun-text-secondary focus:border-orange-400/50 focus:ring-orange-400/20 resize-none"
          />
          <div className="flex justify-between text-xs text-miun-text-secondary">
            <span>Opcional, mas muito útil para outros usuários</span>
            <span>{comment.length}/500</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button
            type="submit"
            disabled={rating === 0 || submitReviewMutation.isPending}
            className="flex-1 bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white border-0"
          >
            {submitReviewMutation.isPending ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Enviando...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4" />
                Enviar Avaliação
              </div>
            )}
          </Button>


          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="border-miun-border/30 text-miun-text-secondary hover:bg-miun-card/30"
            >
              Cancelar
            </Button>
          )}

          {existingReview && (
            <Button
              type="button"
              variant="outline"
              onClick={handleDelete}
              disabled={deleteReviewMutation.isPending}
              className="border-red-500/30 text-red-400 hover:bg-red-500/10"
            >
              {deleteReviewMutation.isPending ? "Excluindo..." : "Excluir"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}