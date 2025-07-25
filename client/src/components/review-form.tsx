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
  const [currentStep, setCurrentStep] = useState(1);
  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState(existingReview?.comment || "");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const totalSteps = 3;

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

  // Funções de navegação do quiz
  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const canProceed = () => {
    if (currentStep === 1) return rating > 0;
    return true;
  };

  return (
    <div className="bg-black rounded-2xl p-6 border border-orange-500/30 shadow-2xl max-w-md mx-auto">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-xl font-bold text-white">
            {existingReview ? "Editar Avaliação" : "Nova Avaliação"}
          </h3>
          <span className="text-miun-text-secondary text-sm">
            {currentStep} de {totalSteps}
          </span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-orange-500 to-pink-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Step Content */}
      <div className="min-h-[300px] flex flex-col justify-center">
        {currentStep === 1 && (
          <div className="text-center">
            <div className="mb-6">
              <h4 className="text-2xl font-bold text-white mb-3">
                Como foi sua experiência?
              </h4>
              <p className="text-miun-text-secondary">
                Avalie de 1 a 5 estrelas
              </p>
            </div>
            
            <div className="flex justify-center gap-3 mb-6">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="p-2 transition-all duration-300 hover:scale-125"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                >
                  <Star
                    className={`w-12 h-12 transition-all duration-300 ${
                      (hoverRating || rating) >= star
                        ? "text-yellow-400 fill-yellow-400 drop-shadow-xl"
                        : "text-gray-600 hover:text-gray-500"
                    }`}
                  />
                </button>
              ))}
            </div>

            {rating > 0 && (
              <div className="bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-xl p-4 inline-block">
                <p className="text-orange-400 font-semibold text-lg">
                  {rating === 1 && "Muito ruim 😞"}
                  {rating === 2 && "Ruim 😐"}
                  {rating === 3 && "Regular 🙂"}
                  {rating === 4 && "Bom 😊"}
                  {rating === 5 && "Excelente! ⭐"}
                </p>
              </div>
            )}
          </div>
        )}

        {currentStep === 2 && (
          <div>
            <div className="mb-6 text-center">
              <h4 className="text-2xl font-bold text-white mb-3">
                Conte mais detalhes
              </h4>
              <p className="text-miun-text-secondary">
                Sua opinião ajuda outros usuários
              </p>
            </div>
            
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="O que mais gostou? Pontos de melhoria? Dicas?"
              rows={6}
              maxLength={500}
              className="bg-gray-900/50 border-2 border-orange-500/30 text-white placeholder:text-gray-500 focus:border-orange-400 focus:ring-4 focus:ring-orange-400/20 resize-none rounded-xl w-full p-4"
            />
            
            <div className="flex justify-between items-center mt-3">
              <span className="text-xs text-gray-400">
                💡 Opcional
              </span>
              <span className={`text-xs ${comment.length > 450 ? 'text-red-400' : 'text-gray-400'}`}>
                {comment.length}/500
              </span>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="text-center">
            <div className="mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-2xl font-bold text-white mb-3">
                Confirmar Avaliação
              </h4>
              <p className="text-miun-text-secondary mb-6">
                Revise sua avaliação antes de publicar
              </p>
            </div>

            <div className="bg-gray-900/50 rounded-xl p-6 text-left mb-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-white font-semibold">Avaliação:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-5 h-5 ${
                        star <= rating ? "text-yellow-400 fill-yellow-400" : "text-gray-600"
                      }`}
                    />
                  ))}
                </div>
              </div>
              {comment && (
                <div>
                  <span className="text-white font-semibold block mb-2">Comentário:</span>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {comment}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-3 pt-6">
        {currentStep > 1 && (
          <Button
            type="button"
            variant="outline"
            onClick={prevStep}
            className="border-2 border-gray-600 text-gray-300 hover:bg-gray-800 px-6"
          >
            Voltar
          </Button>
        )}

        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="border-2 border-red-500/40 text-red-400 hover:bg-red-500/10 px-6"
          >
            Cancelar
          </Button>
        )}

        <div className="flex-1"></div>

        {currentStep < totalSteps ? (
          <Button
            type="button"
            onClick={nextStep}
            disabled={!canProceed()}
            className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white px-8"
          >
            Próximo
          </Button>
        ) : (
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={submitReviewMutation.isPending}
            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-8"
          >
            {submitReviewMutation.isPending ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Publicando...
              </div>
            ) : (
              "Publicar"
            )}
          </Button>
        )}

        {existingReview && currentStep === totalSteps && (
          <Button
            type="button"
            variant="outline"
            onClick={handleDelete}
            disabled={deleteReviewMutation.isPending}
            className="border-2 border-red-500/40 text-red-400 hover:bg-red-500/10 px-6 ml-2"
          >
            {deleteReviewMutation.isPending ? "Excluindo..." : "Excluir"}
          </Button>
        )}
      </div>
    </div>
  );
}