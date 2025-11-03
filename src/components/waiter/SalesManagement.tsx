import { useState } from 'react';
import { useKV } from '@github/spark/hooks';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, ArrowCounterClockwise, Receipt } from '@phosphor-icons/react';
import { toast } from 'sonner';
import type { Order, Sale, Return, Recipe, Product } from '@/lib/types';

interface SalesManagementProps {
  userName: string;
}

export function SalesManagement({ userName }: SalesManagementProps) {
  const [orders, setOrders] = useKV<Order[]>('orders', []);
  const [sales, setSales] = useKV<Sale[]>('sales', []);
  const [returns, setReturns] = useKV<Return[]>('returns', []);
  const [recipes] = useKV<Recipe[]>('recipes', []);
  const [products, setProducts] = useKV<Product[]>('products', []);
  
  const [returnDialogOpen, setReturnDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [returnReason, setReturnReason] = useState<'unfinished' | 'unsellable-wine' | 'error' | 'customer-complaint'>('unfinished');
  const [returnNotes, setReturnNotes] = useState('');

  const completedOrders = orders?.filter((o) => o.status === 'completed' && o.waiterName === userName) || [];

  const handleCompleteSale = (order: Order, paymentMethod: string) => {
    const sale: Sale = {
      id: Date.now().toString(),
      orderId: order.id,
      total: order.total,
      timestamp: Date.now(),
      paymentMethod,
      waiterName: userName,
    };

    setSales((current = []) => [...current, sale]);
    toast.success(`Venta registrada: €${order.total.toFixed(2)}`);
  };

  const openReturnDialog = (order: Order) => {
    setSelectedOrder(order);
    setReturnDialogOpen(true);
  };

  const handleSubmitReturn = () => {
    if (!selectedOrder) return;

    const returnRecord: Return = {
      id: Date.now().toString(),
      orderId: selectedOrder.id,
      items: selectedOrder.items,
      reason: returnReason,
      notes: returnNotes,
      timestamp: Date.now(),
      waiterName: userName,
    };

    setReturns((current = []) => [...current, returnRecord]);

    selectedOrder.items.forEach((item) => {
      const recipe = recipes?.find((r) => r.id === item.recipeId);
      if (recipe) {
        recipe.ingredients.forEach((ing) => {
          setProducts((current = []) =>
            current.map((p) =>
              p.id === ing.productId
                ? { ...p, currentStock: p.currentStock + ing.quantity * item.quantity }
                : p
            )
          );
        });
      }
    });

    setOrders((current = []) =>
      current.map((o) => (o.id === selectedOrder.id ? { ...o, status: 'cancelled' as const } : o))
    );

    toast.success('Devolución registrada');
    setReturnDialogOpen(false);
    setSelectedOrder(null);
    setReturnNotes('');
  };

  const getRecipeName = (recipeId: string) => {
    return recipes?.find((r) => r.id === recipeId)?.name || 'Desconocido';
  };

  const hasSale = (orderId: string) => {
    return sales?.some((s) => s.orderId === orderId) || false;
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold">Gestión de Ventas</h2>
        <p className="text-sm text-muted-foreground">Registra ventas y devoluciones</p>
      </div>

      {completedOrders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Receipt className="text-muted-foreground mb-4" size={48} />
            <p className="text-muted-foreground">No tienes órdenes completadas</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {completedOrders.map((order) => {
            const alreadySold = hasSale(order.id);
            return (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">Orden #{order.id.slice(-6)}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(order.timestamp).toLocaleString('es-ES')}
                      </p>
                    </div>
                    <Badge className="bg-green-500 hover:bg-green-600">
                      <CheckCircle className="mr-1" size={14} />
                      Completada
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-3">
                    {order.tableNumber && (
                      <p className="text-sm">Mesa: {order.tableNumber}</p>
                    )}

                    <div className="border-t pt-3">
                      <p className="text-sm font-medium mb-2">Items:</p>
                      <div className="flex flex-col gap-1">
                        {order.items.map((item, idx) => (
                          <p key={idx} className="text-sm">
                            {item.quantity}x {getRecipeName(item.recipeId)}
                          </p>
                        ))}
                      </div>
                    </div>

                    <div className="border-t pt-3">
                      <p className="text-lg font-bold">Total: €{order.total.toFixed(2)}</p>
                    </div>

                    {alreadySold ? (
                      <div className="flex gap-2">
                        <Badge variant="outline" className="w-full justify-center py-2">
                          Venta Registrada
                        </Badge>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => openReturnDialog(order)}
                        >
                          <ArrowCounterClockwise size={16} />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Select onValueChange={(method) => handleCompleteSale(order, method)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Registrar Venta" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="cash">Efectivo</SelectItem>
                            <SelectItem value="card">Tarjeta</SelectItem>
                            <SelectItem value="transfer">Transferencia</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openReturnDialog(order)}
                        >
                          <ArrowCounterClockwise size={16} />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={returnDialogOpen} onOpenChange={setReturnDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar Devolución</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 mt-4">
            <div className="flex flex-col gap-2">
              <Label>Motivo de Devolución</Label>
              <RadioGroup value={returnReason} onValueChange={(v: any) => setReturnReason(v)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="unfinished" id="unfinished" />
                  <Label htmlFor="unfinished" className="font-normal cursor-pointer">
                    Plato no terminado
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="unsellable-wine" id="unsellable-wine" />
                  <Label htmlFor="unsellable-wine" className="font-normal cursor-pointer">
                    Vino no servible
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="error" id="error" />
                  <Label htmlFor="error" className="font-normal cursor-pointer">
                    Error del oficio
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="customer-complaint" id="customer-complaint" />
                  <Label htmlFor="customer-complaint" className="font-normal cursor-pointer">
                    Queja del cliente
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="notes">Notas Adicionales</Label>
              <Textarea
                id="notes"
                value={returnNotes}
                onChange={(e) => setReturnNotes(e.target.value)}
                placeholder="Describe más detalles..."
                rows={3}
              />
            </div>

            <Button onClick={handleSubmitReturn} className="w-full">
              Confirmar Devolución
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
