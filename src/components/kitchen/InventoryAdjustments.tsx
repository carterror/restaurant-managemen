import { useState } from 'react';
import { useKV } from '@github/spark/hooks';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Warning, Package } from '@phosphor-icons/react';
import { toast } from 'sonner';
import type { Product, InventoryAdjustment } from '@/lib/types';

interface InventoryAdjustmentsProps {
  userName: string;
}

export function InventoryAdjustments({ userName }: InventoryAdjustmentsProps) {
  const [products, setProducts] = useKV<Product[]>('products', []);
  const [adjustments, setAdjustments] = useKV<InventoryAdjustment[]>('inventory-adjustments', []);
  
  const [type, setType] = useState<'waste' | 'additional-use' | 'manual-correction'>('waste');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');

  const ingredients = products?.filter((p) => p.category === 'ingredient') || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!productId || !quantity || !reason) {
      toast.error('Completa todos los campos');
      return;
    }

    const quantityNum = parseFloat(quantity);
    if (quantityNum <= 0) {
      toast.error('La cantidad debe ser mayor a 0');
      return;
    }

    const adjustment: InventoryAdjustment = {
      id: Date.now().toString(),
      productId,
      quantity: type === 'manual-correction' ? quantityNum : -quantityNum,
      type,
      reason,
      timestamp: Date.now(),
      userName,
    };

    setAdjustments((current = []) => [...current, adjustment]);

    setProducts((current = []) =>
      current.map((p) =>
        p.id === productId
          ? { ...p, currentStock: p.currentStock + adjustment.quantity }
          : p
      )
    );

    toast.success('Ajuste registrado correctamente');

    setProductId('');
    setQuantity('');
    setReason('');
  };

  const getProductName = (id: string) => {
    return products?.find((p) => p.id === id)?.name || 'Desconocido';
  };

  const recentAdjustments = adjustments?.slice(-10).reverse() || [];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold">Ajustes de Inventario</h2>
        <p className="text-sm text-muted-foreground">Registra desperdicios y uso adicional</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Nuevo Ajuste</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label>Tipo de Ajuste</Label>
                <RadioGroup value={type} onValueChange={(v: any) => setType(v)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="waste" id="waste" />
                    <Label htmlFor="waste" className="font-normal cursor-pointer">
                      Desperdicio (error del oficio)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="additional-use" id="additional-use" />
                    <Label htmlFor="additional-use" className="font-normal cursor-pointer">
                      Uso adicional de ingrediente
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="manual-correction" id="manual-correction" />
                    <Label htmlFor="manual-correction" className="font-normal cursor-pointer">
                      Corrección manual (agregar stock)
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="product">Ingrediente</Label>
                <Select value={productId} onValueChange={setProductId}>
                  <SelectTrigger id="product">
                    <SelectValue placeholder="Selecciona un ingrediente" />
                  </SelectTrigger>
                  <SelectContent>
                    {ingredients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} ({p.currentStock} {p.unit} disponible)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="quantity">
                  Cantidad {type === 'manual-correction' ? '(a agregar)' : '(usada/desperdiciada)'}
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  step="0.01"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="reason">Razón / Notas</Label>
                <Textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe el motivo del ajuste..."
                  rows={3}
                  required
                />
              </div>

              <Button type="submit" className="w-full mt-2" disabled={ingredients.length === 0}>
                {ingredients.length === 0 ? 'No hay ingredientes' : 'Registrar Ajuste'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ajustes Recientes</CardTitle>
          </CardHeader>
          <CardContent>
            {recentAdjustments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Package className="text-muted-foreground mb-4" size={48} />
                <p className="text-muted-foreground">No hay ajustes registrados</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3 max-h-[500px] overflow-y-auto">
                {recentAdjustments.map((adj) => {
                  const product = products?.find((p) => p.id === adj.productId);
                  return (
                    <div key={adj.id} className="border rounded-md p-3">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium">{getProductName(adj.productId)}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(adj.timestamp).toLocaleString('es-ES')}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          {adj.type === 'waste' && <Warning className="text-destructive" size={16} />}
                          <span
                            className={`text-sm font-semibold ${
                              adj.quantity < 0 ? 'text-destructive' : 'text-green-600'
                            }`}
                          >
                            {adj.quantity > 0 ? '+' : ''}
                            {adj.quantity} {product?.unit}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mb-1">
                        {adj.type === 'waste'
                          ? 'Desperdicio'
                          : adj.type === 'additional-use'
                          ? 'Uso adicional'
                          : 'Corrección manual'}
                      </p>
                      <p className="text-sm">{adj.reason}</p>
                      <p className="text-xs text-muted-foreground mt-2">Por: {adj.userName}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
