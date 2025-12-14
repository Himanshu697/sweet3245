import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Sweet {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  description: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

interface UseSweets {
  sweets: Sweet[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  searchSweets: (query: string, category?: string, minPrice?: number, maxPrice?: number) => Promise<void>;
  addSweet: (sweet: Omit<Sweet, 'id' | 'created_at' | 'updated_at'>) => Promise<boolean>;
  updateSweet: (id: string, sweet: Partial<Sweet>) => Promise<boolean>;
  deleteSweet: (id: string) => Promise<boolean>;
  purchaseSweet: (id: string, quantity?: number) => Promise<boolean>;
  restockSweet: (id: string, quantity: number) => Promise<boolean>;
}

export const useSweets = (): UseSweets => {
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchSweets = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('sweets')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      setSweets(data as Sweet[]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch sweets';
      setError(message);
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const searchSweets = async (
    query: string,
    category?: string,
    minPrice?: number,
    maxPrice?: number
  ) => {
    try {
      setIsLoading(true);
      setError(null);

      let queryBuilder = supabase.from('sweets').select('*');

      if (query) {
        queryBuilder = queryBuilder.or(`name.ilike.%${query}%,description.ilike.%${query}%`);
      }

      if (category && category !== 'all') {
        queryBuilder = queryBuilder.eq('category', category);
      }

      if (minPrice !== undefined) {
        queryBuilder = queryBuilder.gte('price', minPrice);
      }

      if (maxPrice !== undefined) {
        queryBuilder = queryBuilder.lte('price', maxPrice);
      }

      const { data, error: searchError } = await queryBuilder.order('created_at', { ascending: false });

      if (searchError) throw searchError;

      setSweets(data as Sweet[]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to search sweets';
      setError(message);
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addSweet = async (sweet: Omit<Sweet, 'id' | 'created_at' | 'updated_at'>): Promise<boolean> => {
    try {
      const { error: insertError } = await supabase.from('sweets').insert([sweet]);

      if (insertError) throw insertError;

      toast({
        title: 'Success',
        description: 'Sweet added successfully!',
      });

      await fetchSweets();
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add sweet';
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
      return false;
    }
  };

  const updateSweet = async (id: string, updates: Partial<Sweet>): Promise<boolean> => {
    try {
      const { error: updateError } = await supabase
        .from('sweets')
        .update(updates)
        .eq('id', id);

      if (updateError) throw updateError;

      toast({
        title: 'Success',
        description: 'Sweet updated successfully!',
      });

      await fetchSweets();
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update sweet';
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
      return false;
    }
  };

  const deleteSweet = async (id: string): Promise<boolean> => {
    try {
      const { error: deleteError } = await supabase
        .from('sweets')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;

      toast({
        title: 'Success',
        description: 'Sweet deleted successfully!',
      });

      await fetchSweets();
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete sweet';
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
      return false;
    }
  };

  const purchaseSweet = async (id: string, quantity: number = 1): Promise<boolean> => {
    try {
      const sweet = sweets.find(s => s.id === id);
      if (!sweet) throw new Error('Sweet not found');
      if (sweet.quantity < quantity) throw new Error('Not enough stock');

      const { error: updateError } = await supabase
        .from('sweets')
        .update({ quantity: sweet.quantity - quantity })
        .eq('id', id);

      if (updateError) throw updateError;

      // Record purchase history
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('purchase_history').insert([{
          user_id: user.id,
          sweet_id: id,
          quantity,
          total_price: sweet.price * quantity,
        }]);
      }

      toast({
        title: 'Success',
        description: `Purchased ${quantity} ${sweet.name}!`,
      });

      await fetchSweets();
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to purchase sweet';
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
      return false;
    }
  };

  const restockSweet = async (id: string, quantity: number): Promise<boolean> => {
    try {
      const sweet = sweets.find(s => s.id === id);
      if (!sweet) throw new Error('Sweet not found');

      const { error: updateError } = await supabase
        .from('sweets')
        .update({ quantity: sweet.quantity + quantity })
        .eq('id', id);

      if (updateError) throw updateError;

      toast({
        title: 'Success',
        description: `Restocked ${quantity} units!`,
      });

      await fetchSweets();
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to restock sweet';
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
      return false;
    }
  };

  useEffect(() => {
    fetchSweets();
  }, [fetchSweets]);

  return {
    sweets,
    isLoading,
    error,
    refetch: fetchSweets,
    searchSweets,
    addSweet,
    updateSweet,
    deleteSweet,
    purchaseSweet,
    restockSweet,
  };
};
