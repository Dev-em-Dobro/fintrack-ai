import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Wallet } from "lucide-react";

interface BalanceCardProps {
  userId: string;
}

const BalanceCard = ({ userId }: BalanceCardProps) => {
  const [balance, setBalance] = useState(0);
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBalance();

    const channel = supabase
      .channel('balance-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'transactions',
          filter: `user_id=eq.${userId}`
        },
        () => fetchBalance()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const fetchBalance = async () => {
    try {
      const { data: transactions, error } = await supabase
        .from("transactions")
        .select("amount, type")
        .eq("user_id", userId);

      if (error) throw error;

      const totalIncome = transactions
        ?.filter((t) => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

      const totalExpenses = transactions
        ?.filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

      setIncome(totalIncome);
      setExpenses(totalExpenses);
      setBalance(totalIncome - totalExpenses);
    } catch (error) {
      console.error("Error fetching balance:", error);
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

  if (loading) {
    return (
      <Card className="p-6 bg-gradient-card text-white shadow-strong">
        <div className="animate-pulse">
          <div className="h-4 bg-white/20 rounded w-24 mb-2"></div>
          <div className="h-8 bg-white/20 rounded w-32"></div>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="p-6 bg-gradient-card text-white shadow-strong col-span-full md:col-span-2">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-white/80 text-sm mb-1">Saldo total</p>
            <h2 className="text-4xl font-bold mb-4">{formatCurrency(balance)}</h2>
          </div>
          <div className="p-3 rounded-xl bg-white/10 backdrop-blur-sm">
            <Wallet className="h-6 w-6" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/10">
          <div>
            <div className="flex items-center gap-2 text-white/80 text-sm mb-1">
              <TrendingUp className="h-4 w-4" />
              <span>Receitas</span>
            </div>
            <p className="text-xl font-semibold">{formatCurrency(income)}</p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-white/80 text-sm mb-1">
              <TrendingDown className="h-4 w-4" />
              <span>Despesas</span>
            </div>
            <p className="text-xl font-semibold">{formatCurrency(expenses)}</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default BalanceCard;
