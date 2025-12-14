import React from 'react';
import { Sweet } from '@/hooks/useSweets';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, Package, Pencil, Trash2, PackagePlus } from 'lucide-react';

interface SweetCardProps {
  sweet: Sweet;
  onPurchase: (id: string) => void;
  onEdit?: (sweet: Sweet) => void;
  onDelete?: (id: string) => void;
  onRestock?: (sweet: Sweet) => void;
  isPurchasing?: boolean;
}

const SweetCard: React.FC<SweetCardProps> = ({
  sweet,
  onPurchase,
  onEdit,
  onDelete,
  onRestock,
  isPurchasing = false,
}) => {
  const { isAdmin } = useAuth();
  const isOutOfStock = sweet.quantity === 0;
  const isLowStock = sweet.quantity <= 5 && sweet.quantity > 0;

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      chocolate: 'bg-chocolate text-primary-foreground',
      candy: 'bg-candy-pink text-primary-foreground',
      gummy: 'bg-strawberry text-primary-foreground',
      caramel: 'bg-caramel text-primary-foreground',
      mint: 'bg-mint text-primary-foreground',
      cookie: 'bg-amber-600 text-primary-foreground',
      cake: 'bg-pink-500 text-primary-foreground',
    };
    return colors[category.toLowerCase()] || 'bg-secondary text-secondary-foreground';
  };

  return (
    <Card className="group overflow-hidden hover:-translate-y-2">
      {/* Image */}
      <div className="relative h-48 bg-gradient-to-br from-secondary to-muted overflow-hidden">
        {sweet.image_url ? (
          <img
            src={sweet.image_url}
            alt={sweet.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-16 h-16 text-muted-foreground/50" />
          </div>
        )}
        
        {/* Category badge */}
        <Badge className={`absolute top-3 left-3 ${getCategoryColor(sweet.category)}`}>
          {sweet.category}
        </Badge>

        {/* Low stock warning */}
        {isLowStock && (
          <Badge className="absolute top-3 right-3 bg-amber-500 text-white">
            Low Stock
          </Badge>
        )}

        {/* Stock indicator */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-foreground/60 flex items-center justify-center">
            <span className="text-primary-foreground font-display text-xl font-bold">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <CardContent className="p-5">
        <h3 className="font-display text-xl font-semibold text-foreground mb-2 line-clamp-1">
          {sweet.name}
        </h3>
        {sweet.description && (
          <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
            {sweet.description}
          </p>
        )}
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-primary">
            ₹{sweet.price.toFixed(2)}
          </span>
          <span className={`text-sm font-medium ${isOutOfStock ? 'text-destructive' : isLowStock ? 'text-amber-600' : 'text-muted-foreground'}`}>
            {sweet.quantity} in stock
          </span>
        </div>
      </CardContent>

      <CardFooter className="p-5 pt-0 flex gap-2">
        <Button
          variant="candy"
          size="lg"
          className="flex-1"
          onClick={() => onPurchase(sweet.id)}
          disabled={isOutOfStock || isPurchasing}
        >
          <ShoppingCart className="w-5 h-5" />
          {isPurchasing ? 'Purchasing...' : 'Purchase'}
        </Button>

        {isAdmin && (
          <>
            <Button
              variant="outline"
              size="icon"
              onClick={() => onRestock?.(sweet)}
              title="Restock"
            >
              <PackagePlus className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => onEdit?.(sweet)}
              title="Edit"
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant="destructive"
              size="icon"
              onClick={() => onDelete?.(sweet.id)}
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  );
};

export default SweetCard;
