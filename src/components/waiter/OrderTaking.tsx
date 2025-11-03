import { useState } from 'react';
import { useKV } from '@github/spark/hooks';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Plus, Minus, ShoppingCart, ForkKnife } from '@phosphor-icons/react';
import { toast } from 'sonner';
import type { Recipe, Order, OrderItem, Product } from '@/lib/types';

interface OrderTakingProps {
  userName: string;
}

export function OrderTaking({ userName }: OrderTakingProps) {
  const [recipes] = useKV<Recipe[]>('recipes', []);
  const [orders, setOrders] = useKV<Order[]>('orders', []);
  const [products] = useKV<Product[]>('products', []);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [tableNumber, setTableNumber] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);

  const addToCart = (recipeId: string) => {
    const existingItem = cart.find((item) => item.recipeId === recipeId);
    if (existingItem) {
      setCart(cart.map((item) =>
        item.recipeId === recipeId ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { recipeId, quantity: 1 }]);
    }
    toast.success('Agregado al pedido');
  };

  const updateQuantity = (recipeId: string, delta: number) => {
    setCart((current) =>
      current
        .map((item) =>
          item.recipeId === recipeId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const updateNotes = (recipeId: string, notes: string) => {
    setCart(cart.map((item) =>
      item.recipeId === recipeId ? { ...item, notes } : item
    ));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => {
      const recipe = recipes?.find((r) => r.id === item.recipeId);
      return sum + (recipe ? recipe.price * item.quantity : 0);
    }, 0);
  };

  const checkInventory = () => {
    const requiredIngredients = new Map<string, number>();

    cart.forEach((item) => {
      const recipe = recipes?.find((r) => r.id === item.recipeId);
      if (recipe) {
        recipe.ingredients.forEach((ing) => {
          const current = requiredIngredients.get(ing.productId) || 0;
          requiredIngredients.set(ing.productId, current + ing.quantity * item.quantity);
        });
      }
    });

    for (const [productId, required] of requiredIngredients) {
      const product = products?.find((p) => p.id === productId);
      if (!product || product.currentStock < required) {
        return { available: false, product: product?.name || 'Desconocido' };
      }
    }

    return { available: true };
  };

  const handleSubmitOrder = () => {
    if (cart.length === 0) {
      toast.error('El pedido está vacío');
      return;
    }

    const inventoryCheck = checkInventory();
    if (!inventoryCheck.available) {
      toast.error(`Stock insuficiente para: ${inventoryCheck.product}`);
      return;
    }

    const order: Order = {
      id: Date.now().toString(),
      items: cart,
      status: 'pending',
      waiterName: userName,
      tableNumber: tableNumber || undefined,
      timestamp: Date.now(),
      total: calculateTotal(),
    };

    setOrders((current = []) => [...current, order]);
    toast.success('Orden enviada a cocina');
    
    setCart([]);
    setTableNumber('');
    setSheetOpen(false);
  };

  const getRecipeName = (recipeId: string) => {
    return recipes?.find((r) => r.id === recipeId)?.name || 'Desconocido';
  };

  const getRecipePrice = (recipeId: string) => {
    return recipes?.find((r) => r.id === recipeId)?.price || 0;
  };

  const groupedRecipes = recipes?.reduce((acc, recipe) => {
    if (!acc[recipe.category]) {
      acc[recipe.category] = [];
    }
    acc[recipe.category].push(recipe);
    return acc;
  }, {} as Record<string, Recipe[]>) || {};

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Tomar Orden</h2>
          <p className="text-sm text-muted-foreground">Selecciona items del menú</p>
        </div>
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button className="relative">
              <ShoppingCart className="mr-2" size={20} />
              Ver Pedido
              {cartItemCount > 0 && (
                <Badge className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center">
                  {cartItemCount}
                </Badge>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Pedido Actual</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-4 mt-6">
              <div className="flex flex-col gap-2">
                <Label htmlFor="table">Número de Mesa (opcional)</Label>
                <Input
                  id="table"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="Ej: 5"
                />
              </div>

              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <ShoppingCart className="text-muted-foreground mb-4" size={48} />
                  <p className="text-muted-foreground">El pedido está vacío</p>
                </div>
              ) : (
                <>
                  <div className="flex flex-col gap-3">
                    {cart.map((item) => (
                      <Card key={item.recipeId}>
                        <CardContent className="pt-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <p className="font-medium">{getRecipeName(item.recipeId)}</p>
                              <p className="text-sm text-muted-foreground">
                                €{getRecipePrice(item.recipeId).toFixed(2)} c/u
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateQuantity(item.recipeId, -1)}
                              >
                                <Minus size={16} />
                              </Button>
                              <span className="font-semibold w-8 text-center">{item.quantity}</span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateQuantity(item.recipeId, 1)}
                              >
                                <Plus size={16} />
                              </Button>
                            </div>
                          </div>
                          <Textarea
                            placeholder="Notas especiales..."
                            value={item.notes || ''}
                            onChange={(e) => updateNotes(item.recipeId, e.target.value)}
                            rows={2}
                            className="text-sm"
                          />
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <div className="border-t pt-4 mt-2">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-semibold">Total:</span>
                      <span className="text-2xl font-bold">€{calculateTotal().toFixed(2)}</span>
                    </div>
                    <Button className="w-full" size="lg" onClick={handleSubmitOrder}>
                      Enviar a Cocina
                    </Button>
                  </div>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {(!recipes || recipes.length === 0) ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ForkKnife className="text-muted-foreground mb-4" size={48} />
            <p className="text-muted-foreground">No hay recetas en el menú</p>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          {Object.entries(groupedRecipes).map(([category, categoryRecipes]) => (
            <div key={category}>
              <h3 className="text-xl font-semibold mb-4">{category}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {categoryRecipes.map((recipe) => (
                  <Card key={recipe.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardHeader>
                      <CardTitle className="text-lg">{recipe.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{recipe.preparationTime} min</p>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-end justify-between">
                        <span className="text-2xl font-bold">€{recipe.price.toFixed(2)}</span>
                        <Button onClick={() => addToCart(recipe.id)} size="sm">
                          <Plus className="mr-1" size={16} />
                          Agregar
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
