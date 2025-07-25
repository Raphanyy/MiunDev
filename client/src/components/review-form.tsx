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
    <div className="bg-gradient-to-br from-black via-gray-950 to-black backdrop-blur-xl rounded-2xl p-8 border border-orange-500/20 shadow-2xl">
      {/* Header with gradient accent */}
      <div className="flex items-center gap-4 mb-8 relative">
        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
          <MessageCircle className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white mb-1">
            {existingReview ? "Editar Avaliação" : "Nova Avaliação"}
          </h3>
          <p className="text-miun-text-secondary text-sm">
            Compartilhe sua experiência e ajude outros usuários
          </p>
        </div>
        {/* Decorative gradient line */}
        <div className="absolute -bottom-4 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500/30 to-transparent"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Star Rating Section */}
        <div className="bg-gradient-to-br from-gray-900/50 to-black/50 rounded-xl p-6 border border-orange-500/10">
          <label className="text-base font-semibold text-white mb-4 block">
            Como foi sua experiência? *
          </label>
          
          <div className="flex items-center justify-center gap-2 mb-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="p-2 transition-all duration-200 hover:scale-125 active:scale-110"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
              >
                <Star
                  className={`w-10 h-10 transition-all duration-200 ${
                    (hoverRating || rating) >= star
                      ? "text-yellow-400 fill-yellow-400 drop-shadow-lg"
                      : "text-gray-500 hover:text-gray-400"
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Rating feedback */}
          <div className="text-center">
            {(hoverRating || rating) > 0 && (
              <div className="bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-lg px-4 py-2 inline-block">
                <p className="text-orange-400 font-medium">
                  {(hoverRating || rating) === 1 && "Muito ruim 😞"}
                  {(hoverRating || rating) === 2 && "Ruim 😐"}
                  {(hoverRating || rating) === 3 && "Regular 🙂"}
                  {(hoverRating || rating) === 4 && "Bom 😊"}
                  {(hoverRating || rating) === 5 && "Excelente! ⭐"}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Comment Section */}
        <div className="bg-gradient-to-br from-gray-900/50 to-black/50 rounded-xl p-6 border border-orange-500/10">
          <label className="text-base font-semibold text-white mb-4 block">
            Conte mais sobre sua experiência
          </label>
          <p className="text-miun-text-secondary text-sm mb-4">
            Sua opinião detalhada ajuda outros usuários a tomar melhores decisões
          </p>
          
          <div className="relative">
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Descreva o que mais gostou, pontos de melhoria, dicas para outros usuários..."
              rows={5}
              maxLength={500}
              className="bg-black/80 border-2 border-orange-500/20 text-white placeholder:text-gray-500 focus:border-orange-400/60 focus:ring-4 focus:ring-orange-400/10 resize-none rounded-xl w-full p-4 transition-all duration-200"
            />
            
            {/* Character counter with gradient */}
            <div className="flex justify-between items-center mt-3">
              <span className="text-xs text-gray-400">
                💡 Opcional, mas muito valioso para a comunidade
              </span>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${comment.length > 400 ? 'bg-red-400' : comment.length > 250 ? 'bg-yellow-400' : 'bg-green-400'}`}></div>
                <span className={`text-xs font-medium ${comment.length > 450 ? 'text-red-400' : 'text-gray-400'}`}>
                  {comment.length}/500
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-6">
          <Button
            type="submit"
            disabled={rating === 0 || submitReviewMutation.isPending}
            className="flex-1 bg-gradient-to-r from-orange-500 via-orange-600 to-pink-500 hover:from-orange-600 hover:via-pink-500 hover:to-pink-600 text-white border-0 h-12 text-base font-semibold shadow-xl hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-200"
          >
            {submitReviewMutation.isPending ? (
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Publicando avaliação...
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Send className="w-5 h-5" />
                Publicar Avaliação
              </div>
            )}
          </Button>

          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="border-2 border-gray-600 text-gray-300 hover:bg-gray-800 hover:border-gray-500 h-12 px-6 transition-all duration-200"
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
              className="border-2 border-red-500/40 text-red-400 hover:bg-red-500/10 hover:border-red-400 h-12 px-6 transition-all duration-200"
            >
              {deleteReviewMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                  Excluindo...
                </div>
              ) : (
                "Excluir"
              )}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}