import { useKV } from '@github/spark/hooks';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Clock, CheckCircle } from '@phosphor-icons/react';
import { toast } from 'sonner';
import type { Order, Recipe, Product } from '@/lib/types';

interface KitchenQueueProps {
  userName: string;
}

export function KitchenQueue({ userName }: KitchenQueueProps) {
  const [orders, setOrders] = useKV<Order[]>('orders', []);
  const [recipes] = useKV<Recipe[]>('recipes', []);
  const [products, setProducts] = useKV<Product[]>('products', []);

  const pendingOrders = orders?.filter((o) => o.status === 'pending' || o.status === 'preparing') || [];

  const handleStartOrder = (orderId: string) => {
    setOrders((current = []) =>
      current.map((o) => (o.id === orderId ? { ...o, status: 'preparing' as const } : o))
    );
    toast.success('Orden en preparación');
  };

  const handleCompleteOrder = (orderId: string) => {
    const order = orders?.find((o) => o.id === orderId);
    if (!order) return;

    order.items.forEach((item) => {
      const recipe = recipes?.find((r) => r.id === item.recipeId);
      if (recipe) {
        recipe.ingredients.forEach((ing) => {
          setProducts((current = []) =>
            current.map((p) =>
              p.id === ing.productId
                ? { ...p, currentStock: p.currentStock - ing.quantity * item.quantity }
                : p
            )
          );
        });
      }
    });

    setOrders((current = []) =>
      current.map((o) => (o.id === orderId ? { ...o, status: 'completed' as const } : o))
    );
    
    toast.success('Orden completada');
  };

  const getRecipeName = (recipeId: string) => {
    return recipes?.find((r) => r.id === recipeId)?.name || 'Desconocido';
  };

  const getPreparationTime = (recipeId: string) => {
    return recipes?.find((r) => r.id === recipeId)?.preparationTime || 0;
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold">Cola de Órdenes</h2>
        <p className="text-sm text-muted-foreground">
          {pendingOrders.length} {pendingOrders.length === 1 ? 'orden pendiente' : 'órdenes pendientes'}
        </p>
      </div>

      {pendingOrders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CheckCircle className="text-muted-foreground mb-4" size={48} />
            <p className="text-muted-foreground">No hay órdenes pendientes</p>
            <p className="text-sm text-muted-foreground">Las nuevas órdenes aparecerán aquí</p>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[calc(100vh-240px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pr-4">
            {pendingOrders.map((order) => {
              const totalTime = order.items.reduce((sum, item) => {
                return sum + getPreparationTime(item.recipeId);
              }, 0);

              return (
                <Card key={order.id} className={order.status === 'preparing' ? 'border-accent border-2' : ''}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">Orden #{order.id.slice(-6)}</CardTitle>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(order.timestamp).toLocaleTimeString('es-ES', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      <Badge variant={order.status === 'preparing' ? 'default' : 'secondary'}>
                        {order.status === 'preparing' ? 'Preparando' : 'Pendiente'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col gap-3">
                      <div>
                        <p className="text-sm font-medium mb-2">Mesero: {order.waiterName}</p>
                        {order.tableNumber && (
                          <p className="text-sm text-muted-foreground">Mesa: {order.tableNumber}</p>
                        )}
                      </div>

                      <div className="border-t pt-3">
                        <p className="text-sm font-medium mb-2">Items:</p>
                        <div className="flex flex-col gap-2">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span>
                                {item.quantity}x {getRecipeName(item.recipeId)}
                              </span>
                              <span className="text-muted-foreground">
                                {getPreparationTime(item.recipeId)}min
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {order.items.some((item) => item.notes) && (
                        <div className="border-t pt-3">
                          <p className="text-sm font-medium mb-2">Notas:</p>
                          {order.items
                            .filter((item) => item.notes)
                            .map((item, idx) => (
                              <p key={idx} className="text-xs text-muted-foreground italic">
                                • {item.notes}
                              </p>
                            ))}
                        </div>
                      )}

                      <div className="border-t pt-3 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1">
                          <Clock size={16} className="text-muted-foreground" />
                          <span className="font-medium">{totalTime} min</span>
                        </div>
                        <span className="font-semibold">€{order.total.toFixed(2)}</span>
                      </div>

                      <div className="flex gap-2 mt-2">
                        {order.status === 'pending' && (
                          <Button className="w-full" onClick={() => handleStartOrder(order.id)}>
                            Comenzar
                          </Button>
                        )}
                        {order.status === 'preparing' && (
                          <Button className="w-full bg-green-600 hover:bg-green-700" onClick={() => handleCompleteOrder(order.id)}>
                            <CheckCircle className="mr-2" size={18} />
                            Completar
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
