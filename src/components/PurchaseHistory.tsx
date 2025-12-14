import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { History, Package, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

interface PurchaseRecord {
  id: string;
  quantity: number;
  total_price: number;
  purchased_at: string;
  sweet: {
    name: string;
    category: string;
  } | null;
}

const PurchaseHistory: React.FC = () => {
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPurchases = async () => {
      try {
        const { data, error } = await supabase
          .from('purchase_history')
          .select(`
            id,
            quantity,
            total_price,
            purchased_at,
            sweet:sweets(name, category)
          `)
          .order('purchased_at', { ascending: false })
          .limit(10);

        if (error) throw error;

        setPurchases(data as PurchaseRecord[]);
      } catch (error) {
        console.error('Error fetching purchases:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPurchases();
  }, []);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5" />
          Recent Purchases
        </CardTitle>
      </CardHeader>
      <CardContent>
        {purchases.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Package className="w-10 h-10 mx-auto mb-3 opacity-50" />
            <p>No purchases yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {purchases.map((purchase) => (
              <div
                key={purchase.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
              >
                <div>
                  <p className="font-medium">{purchase.sweet?.name || 'Unknown'}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="secondary" className="text-xs">
                      {purchase.sweet?.category || 'N/A'}
                    </Badge>
                    <span>× {purchase.quantity}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary">₹{purchase.total_price.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(purchase.purchased_at), 'MMM d, yyyy')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PurchaseHistory;
