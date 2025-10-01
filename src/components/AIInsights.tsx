import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, TrendingUp, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AIInsightsProps {
  userId: string;
}

interface Insight {
  highestCategory: string;
  categoryAmount: number;
  suggestion: string;
  totalExpenses: number;
}

const AIInsights = ({ userId }: AIInsightsProps) => {
  const [insights, setInsights] = useState<Insight | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    generateInsights();
  }, [userId]);

  const generateInsights = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-finances", {
        body: { userId },
      });

      if (error) {
        if (error.message?.includes("429") || error.message?.includes("rate limit")) {
          toast({
            variant: "destructive",
            title: "Limite de uso atingido",
            description: "Por favor, tente novamente em alguns minutos.",
          });
        } else if (error.message?.includes("402") || error.message?.includes("payment")) {
          toast({
            variant: "destructive",
            title: "Créditos insuficientes",
            description: "Adicione créditos para continuar usando a IA.",
          });
        } else {
          throw error;
        }
        return;
      }

      setInsights(data);
    } catch (error: any) {
      console.error("Error generating insights:", error);
      toast({
        variant: "destructive",
        title: "Erro ao gerar insights",
        description: "Não foi possível analisar suas finanças no momento.",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  return (
    <Card className="shadow-medium">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Insights com IA
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="space-y-3">
            <div className="animate-pulse">
              <div className="h-4 bg-muted rounded w-full mb-2"></div>
              <div className="h-4 bg-muted rounded w-3/4"></div>
            </div>
          </div>
        ) : insights ? (
          <>
            <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
              <div className="flex items-start gap-3">
                <TrendingUp className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <h4 className="font-semibold mb-1">Categoria com maior gasto</h4>
                  <p className="text-sm text-muted-foreground">
                    {insights.highestCategory}: {formatCurrency(insights.categoryAmount)}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-accent/5 border border-accent/10">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-accent mt-0.5" />
                <div>
                  <h4 className="font-semibold mb-1">Sugestão de economia</h4>
                  <p className="text-sm text-muted-foreground">{insights.suggestion}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total de despesas</span>
                <span className="font-semibold text-destructive">
                  {formatCurrency(insights.totalExpenses)}
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={generateInsights}
              disabled={loading}
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Atualizar análise
            </Button>
          </>
        ) : (
          <div className="text-center py-6">
            <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground mb-4">
              Adicione transações para receber insights personalizados
            </p>
            <Button onClick={generateInsights} disabled={loading}>
              Gerar insights
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AIInsights;
