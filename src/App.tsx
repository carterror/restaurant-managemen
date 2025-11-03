import { useState } from 'react';
import { useKV } from '@github/spark/hooks';
import { Toaster } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { SignOut, ChartBar, Package, ForkKnife, ClipboardText, Warning, ShoppingCart, Receipt } from '@phosphor-icons/react';
import { Login } from '@/components/Login';
import { ProductManagement } from '@/components/admin/ProductManagement';
import { RecipeManagement } from '@/components/admin/RecipeManagement';
import { Analytics } from '@/components/admin/Analytics';
import { KitchenQueue } from '@/components/kitchen/KitchenQueue';
import { InventoryAdjustments } from '@/components/kitchen/InventoryAdjustments';
import { OrderTaking } from '@/components/waiter/OrderTaking';
import { SalesManagement } from '@/components/waiter/SalesManagement';
import type { User } from '@/lib/types';

function App() {
  const [user, setUser] = useKV<User | null>('current-user', null);

  const handleLogin = (role: User['role'], name: string) => {
    setUser({ role, name });
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (!user) {
    return (
      <>
        <Login onLogin={handleLogin} />
        <Toaster position="top-center" />
      </>
    );
  }

  const getRoleBadgeColor = () => {
    switch (user.role) {
      case 'admin':
        return 'bg-primary text-primary-foreground';
      case 'kitchen':
        return 'bg-accent text-accent-foreground';
      case 'waiter':
        return 'bg-secondary text-secondary-foreground';
    }
  };

  const getRoleLabel = () => {
    switch (user.role) {
      case 'admin':
        return 'Administrador';
      case 'kitchen':
        return 'Cocina';
      case 'waiter':
        return 'Mesero';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold">RestaurantOS</h1>
            <Badge className={getRoleBadgeColor()}>{getRoleLabel()}</Badge>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {user.name}
            </span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <SignOut className="mr-2" size={18} />
              Salir
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {user.role === 'admin' && (
          <Tabs defaultValue="analytics" className="w-full">
            <TabsList className="grid w-full grid-cols-3 lg:w-auto">
              <TabsTrigger value="analytics">
                <ChartBar className="mr-2" size={18} />
                <span className="hidden sm:inline">Analíticas</span>
              </TabsTrigger>
              <TabsTrigger value="products">
                <Package className="mr-2" size={18} />
                <span className="hidden sm:inline">Productos</span>
              </TabsTrigger>
              <TabsTrigger value="recipes">
                <ForkKnife className="mr-2" size={18} />
                <span className="hidden sm:inline">Recetas</span>
              </TabsTrigger>
            </TabsList>
            <div className="mt-6">
              <TabsContent value="analytics">
                <Analytics />
              </TabsContent>
              <TabsContent value="products">
                <ProductManagement />
              </TabsContent>
              <TabsContent value="recipes">
                <RecipeManagement />
              </TabsContent>
            </div>
          </Tabs>
        )}

        {user.role === 'kitchen' && (
          <Tabs defaultValue="orders" className="w-full">
            <TabsList className="grid w-full grid-cols-2 lg:w-auto">
              <TabsTrigger value="orders">
                <ClipboardText className="mr-2" size={18} />
                <span className="hidden sm:inline">Órdenes</span>
              </TabsTrigger>
              <TabsTrigger value="inventory">
                <Warning className="mr-2" size={18} />
                <span className="hidden sm:inline">Ajustes</span>
              </TabsTrigger>
            </TabsList>
            <div className="mt-6">
              <TabsContent value="orders">
                <KitchenQueue userName={user.name} />
              </TabsContent>
              <TabsContent value="inventory">
                <InventoryAdjustments userName={user.name} />
              </TabsContent>
            </div>
          </Tabs>
        )}

        {user.role === 'waiter' && (
          <Tabs defaultValue="orders" className="w-full">
            <TabsList className="grid w-full grid-cols-2 lg:w-auto">
              <TabsTrigger value="orders">
                <ShoppingCart className="mr-2" size={18} />
                <span className="hidden sm:inline">Tomar Orden</span>
              </TabsTrigger>
              <TabsTrigger value="sales">
                <Receipt className="mr-2" size={18} />
                <span className="hidden sm:inline">Ventas</span>
              </TabsTrigger>
            </TabsList>
            <div className="mt-6">
              <TabsContent value="orders">
                <OrderTaking userName={user.name} />
              </TabsContent>
              <TabsContent value="sales">
                <SalesManagement userName={user.name} />
              </TabsContent>
            </div>
          </Tabs>
        )}
      </main>

      <Toaster position="top-center" />
    </div>
  );
}

export default App;