import { useKV } from '@github/spark/hooks';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartBar, CurrencyCircleDollar, Package, Warning } from '@phosphor-icons/react';
import type { Sale, Product, InventoryAdjustment, Recipe } from '@/lib/types';

export function Analytics() {
  const [sales] = useKV<Sale[]>('sales', []);
  const [products] = useKV<Product[]>('products', []);
  const [adjustments] = useKV<InventoryAdjustment[]>('inventory-adjustments', []);
  const [recipes] = useKV<Recipe[]>('recipes', []);

  const totalSales = sales?.reduce((sum, sale) => sum + sale.total, 0) || 0;
  const salesCount = sales?.length || 0;
  
  const lowStockProducts = products?.filter((p) => p.currentStock <= p.minStock) || [];
  
  const wasteAdjustments = adjustments?.filter((a) => a.type === 'waste') || [];
  const wasteValue = wasteAdjustments.reduce((sum, adj) => {
    const product = products?.find((p) => p.id === adj.productId);
    return sum + (product ? product.cost * Math.abs(adj.quantity) : 0);
  }, 0);

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    return date.getTime();
  }).reverse();

  const salesByDay = last7Days.map((dayTimestamp) => {
    const dayEnd = dayTimestamp + 24 * 60 * 60 * 1000;
    const daySales = sales?.filter((s) => s.timestamp >= dayTimestamp && s.timestamp < dayEnd) || [];
    const total = daySales.reduce((sum, s) => sum + s.total, 0);
    return {
      day: new Date(dayTimestamp).toLocaleDateString('es-ES', { weekday: 'short' }),
      total,
    };
  });

  const maxSales = Math.max(...salesByDay.map((d) => d.total), 1);

  const topRecipes = recipes?.map((recipe) => {
    const recipeOrders = sales?.reduce((count, sale) => {
      return count;
    }, 0) || 0;
    return { name: recipe.name, count: recipeOrders };
  }).sort((a, b) => b.count - a.count).slice(0, 5) || [];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold">Dashboard Analítico</h2>
        <p className="text-sm text-muted-foreground">Resumen de operaciones y métricas clave</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Ventas Totales</CardTitle>
            <CurrencyCircleDollar className="text-muted-foreground" size={20} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{totalSales.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">{salesCount} transacciones</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Productos</CardTitle>
            <Package className="text-muted-foreground" size={20} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">{recipes?.length || 0} recetas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Stock Bajo</CardTitle>
            <Warning className="text-destructive" size={20} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockProducts.length}</div>
            <p className="text-xs text-muted-foreground mt-1">productos críticos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Desperdicios</CardTitle>
            <ChartBar className="text-muted-foreground" size={20} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{wasteValue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">{wasteAdjustments.length} registros</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Ventas Últimos 7 Días</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              {salesByDay.map((day, index) => (
                <div key={index} className="flex items-center gap-3">
                  <span className="text-sm font-medium w-12">{day.day}</span>
                  <div className="flex-1 bg-muted rounded-full h-8 relative overflow-hidden">
                    <div
                      className="bg-primary h-full rounded-full transition-all duration-300 flex items-center justify-end pr-3"
                      style={{ width: `${(day.total / maxSales) * 100}%` }}
                    >
                      {day.total > 0 && (
                        <span className="text-xs font-medium text-primary-foreground">
                          €{day.total.toFixed(0)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Productos con Stock Bajo</CardTitle>
          </CardHeader>
          <CardContent>
            {lowStockProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Todos los productos tienen stock adecuado
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {lowStockProducts.slice(0, 5).map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-3 border rounded-md">
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Stock: {product.currentStock} {product.unit}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-destructive">
                      Mín: {product.minStock}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Resumen de Desperdicios</CardTitle>
        </CardHeader>
        <CardContent>
          {wasteAdjustments.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No hay desperdicios registrados
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {wasteAdjustments.slice(0, 5).map((adj) => {
                const product = products?.find((p) => p.id === adj.productId);
                return (
                  <div key={adj.id} className="flex items-center justify-between p-3 border rounded-md">
                    <div className="flex-1">
                      <p className="font-medium">{product?.name || 'Producto desconocido'}</p>
                      <p className="text-xs text-muted-foreground">{adj.reason}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(adj.timestamp).toLocaleDateString('es-ES')} - {adj.userName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {Math.abs(adj.quantity)} {product?.unit}
                      </p>
                      <p className="text-xs text-destructive">
                        €{(product ? product.cost * Math.abs(adj.quantity) : 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
