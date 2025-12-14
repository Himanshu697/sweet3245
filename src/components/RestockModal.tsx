import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2, Package } from 'lucide-react';

interface RestockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRestock: (quantity: number) => Promise<boolean>;
  sweetName: string;
  currentQuantity: number;
  isLoading?: boolean;
}

const RestockModal: React.FC<RestockModalProps> = ({
  isOpen,
  onClose,
  onRestock,
  sweetName,
  currentQuantity,
  isLoading = false,
}) => {
  const [quantity, setQuantity] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(quantity);
    if (qty > 0) {
      const success = await onRestock(qty);
      if (success) {
        setQuantity('');
        onClose();
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl flex items-center gap-2">
            <Package className="w-6 h-6 text-primary" />
            Restock Sweet
          </DialogTitle>
          <DialogDescription>
            Add more units of <strong>{sweetName}</strong> to your inventory.
            <br />
            Current stock: <span className="font-semibold">{currentQuantity} units</span>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity to Add</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Enter quantity"
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="caramel" disabled={isLoading || !quantity}>
              {isLoading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Restock
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RestockModal;
