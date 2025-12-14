import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useSweets, Sweet } from '@/hooks/useSweets';
import SweetCard from '@/components/SweetCard';
import SweetFormModal from '@/components/SweetFormModal';
import RestockModal from '@/components/RestockModal';
import SearchFilters from '@/components/SearchFilters';
import AdminPanel from '@/components/AdminPanel';
import PurchaseHistory from '@/components/PurchaseHistory';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Candy, Plus, LogOut, Package, Loader2, ShoppingBag, Settings } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user, signOut, isAdmin } = useAuth();
  const { sweets, isLoading, searchSweets, addSweet, updateSweet, deleteSweet, purchaseSweet, restockSweet } = useSweets();
  const navigate = useNavigate();
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSweet, setEditingSweet] = useState<Sweet | null>(null);
  const [restockSweet_, setRestockSweet] = useState<Sweet | null>(null);
  const [purchasingId, setPurchasingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('shop');

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const handlePurchase = async (id: string) => {
    setPurchasingId(id);
    await purchaseSweet(id);
    setPurchasingId(null);
  };

  const handleEdit = (sweet: Sweet) => {
    setEditingSweet(sweet);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (data: Omit<Sweet, 'id' | 'created_at' | 'updated_at'>) => {
    if (editingSweet) {
      return await updateSweet(editingSweet.id, data);
    }
    return await addSweet(data);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingSweet(null);
  };

  const handleRestock = (sweet: Sweet) => {
    setRestockSweet(sweet);
  };

  const handleRestockSubmit = async (quantity: number) => {
    if (restockSweet_) {
      return await restockSweet(restockSweet_.id, quantity);
    }
    return false;
  };

  return (
    <div className="min-h-screen bg-gradient-sweet">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-candy flex items-center justify-center shadow-candy">
              <Candy className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-2xl font-display font-bold text-foreground">Sweet Shop</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:block">
              {user?.email} {isAdmin && <span className="text-primary font-medium">(Admin)</span>}
            </span>
            <Button variant="ghost" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" /> Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <TabsList className="grid w-full sm:w-auto grid-cols-3 sm:grid-cols-3">
              <TabsTrigger value="shop" className="gap-2">
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">Shop</span>
              </TabsTrigger>
              <TabsTrigger value="history" className="gap-2">
                <Package className="w-4 h-4" />
                <span className="hidden sm:inline">History</span>
              </TabsTrigger>
              {isAdmin && (
                <TabsTrigger value="admin" className="gap-2">
                  <Settings className="w-4 h-4" />
                  <span className="hidden sm:inline">Admin</span>
                </TabsTrigger>
              )}
            </TabsList>

            {isAdmin && activeTab === 'shop' && (
              <Button variant="candy" size="lg" onClick={() => setIsFormOpen(true)}>
                <Plus className="w-5 h-5" /> Add Sweet
              </Button>
            )}
          </div>

          {/* Shop Tab */}
          <TabsContent value="shop" className="space-y-8">
            <div>
              <h1 className="text-4xl font-display font-bold text-foreground">Our Sweets</h1>
              <p className="text-muted-foreground mt-1">Discover delicious treats for every occasion</p>
            </div>

            <SearchFilters onSearch={searchSweets} />

            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
              </div>
            ) : sweets.length === 0 ? (
              <div className="text-center py-20">
                <Package className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-xl font-display font-semibold text-foreground mb-2">No sweets found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {sweets.map((sweet) => (
                  <SweetCard
                    key={sweet.id}
                    sweet={sweet}
                    onPurchase={handlePurchase}
                    onEdit={handleEdit}
                    onDelete={deleteSweet}
                    onRestock={handleRestock}
                    isPurchasing={purchasingId === sweet.id}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <PurchaseHistory />
          </TabsContent>

          {/* Admin Tab */}
          {isAdmin && (
            <TabsContent value="admin">
              <AdminPanel
                sweets={sweets}
                onEdit={handleEdit}
                onDelete={deleteSweet}
                onRestock={handleRestock}
              />
            </TabsContent>
          )}
        </Tabs>
      </main>

      {/* Modals */}
      <SweetFormModal
        isOpen={isFormOpen}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
        editingSweet={editingSweet}
      />

      {restockSweet_ && (
        <RestockModal
          isOpen={!!restockSweet_}
          onClose={() => setRestockSweet(null)}
          onRestock={handleRestockSubmit}
          sweetName={restockSweet_.name}
          currentQuantity={restockSweet_.quantity}
        />
      )}
    </div>
  );
};

export default Dashboard;
