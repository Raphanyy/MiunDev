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
    <div className="bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-xl rounded-xl p-6 border border-miun-border/40">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-full flex items-center justify-center">
          <MessageCircle className="w-4 h-4 text-orange-400" />
        </div>
        <h3 className="text-white font-semibold">
          {existingReview ? "Editar Avaliação" : "Nova avaliação"}
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Star Rating */}
        <div className="space-y-2">
          <label className="text-white/90 text-sm font-medium">Sua avaliação *</label>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1 hover:scale-110 transition-transform"
              >
                <Star
                  className={`w-6 h-6 transition-colors ${
                    star <= (hoverRating || rating)
                      ? "text-orange-400 fill-orange-400"
                      : "text-miun-text-secondary/40"
                  }`}
                />
              </button>
            ))}
          </div>
          {rating > 0 && (
            <p className="text-orange-400 text-xs">
              {rating === 1 && "Muito ruim"}
              {rating === 2 && "Ruim"}
              {rating === 3 && "Regular"}
              {rating === 4 && "Bom"}
              {rating === 5 && "Excelente"}
            </p>
          )}
        </div>

        {/* Comment */}
        <div className="space-y-2">
          <label className="text-white/90 text-sm font-medium">Comentário (opcional)</label>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Compartilhe sua experiência..."
            className="bg-black/40 border border-orange-500/30 text-white placeholder:text-miun-text-secondary/60 resize-none h-20 focus:bg-black/60 focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20 rounded-xl"
            maxLength={500}
          />
          <div className="flex justify-between text-xs text-miun-text-secondary/60">
            <span>Opcional, mas muito útil para outros usuários</span>
            <span>{comment.length}/500</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <Button
            type="submit"
            disabled={rating === 0 || submitReviewMutation.isPending}
            className="flex-1 bg-gradient-to-r from-[#FF5E3A] to-[#FD2062] hover:from-[#FF5E3A]/90 hover:to-[#FD2062]/90 text-white font-semibold py-2.5 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200"
          >
            {submitReviewMutation.isPending ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Enviando...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4" />
                Enviar Avaliação
              </div>
            )}
          </Button>
          
          {existingReview && (
            <Button
              type="button"
              onClick={handleDelete}
              disabled={deleteReviewMutation.isPending}
              variant="outline"
              className="px-6 py-2.5 border-red-500/50 text-red-400 hover:bg-red-500/20 rounded-xl"
            >
              {deleteReviewMutation.isPending ? "Excluindo..." : "Excluir"}
            </Button>
          )}

          {onCancel && (
            <Button
              type="button"
              onClick={onCancel}
              variant="outline"
              className="bg-miun-card/60 border-miun-border/40 text-white hover:bg-miun-card/80 px-6"
            >
              Cancelar
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}