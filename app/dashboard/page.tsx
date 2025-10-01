"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../src/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { useToast } from "../../src/hooks/use-toast";
import { Button } from "../../src/components/ui/button";
import { LogOut, Plus, TrendingUp } from "lucide-react";
import BalanceCard from "../../src/components/BalanceCard";
import TransactionList from "../../src/components/TransactionList";
import AddTransactionDialog from "../../src/components/AddTransactionDialog";
import AIInsights from "../../src/components/AIInsights";

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event: string, session: any) => {
      setUser(session?.user ?? null);
      if (!session) {
        window.location.href = "/auth";
      }
    });

  supabase.auth.getSession().then(({ data: { session } }: { data: { session: any } }) => {
      setUser(session?.user ?? null);
      if (!session) {
        window.location.href = "/auth";
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logout realizado",
      description: "Até logo!",
    });
    window.location.href = "/auth";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span>Carregando...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between p-4 bg-white shadow">
        <div className="flex items-center gap-2">
          <TrendingUp className="text-green-600" />
          <span className="font-bold text-lg">Fintrack AI</span>
        </div>
  <Button onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" /> Sair
        </Button>
      </header>
      <main className="p-4 max-w-3xl mx-auto">
  <BalanceCard userId={user?.id ?? ""} />
        <div className="my-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold">Transações</h2>
          <Button onClick={() => setShowAddDialog(true)}>
            <Plus className="mr-2 h-4 w-4" /> Adicionar
          </Button>
        </div>
  <TransactionList userId={user?.id ?? ""} />
  <AIInsights userId={user?.id ?? ""} />
  <AddTransactionDialog open={showAddDialog} onOpenChange={setShowAddDialog} userId={user?.id ?? ""} />
      </main>
    </div>
  );
}