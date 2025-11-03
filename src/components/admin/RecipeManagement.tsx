import { useState } from 'react';
import { useKV } from '@github/spark/hooks';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash, ForkKnife, Minus } from '@phosphor-icons/react';
import { toast } from 'sonner';
import type { Recipe, RecipeIngredient, Product } from '@/lib/types';

export function RecipeManagement() {
  const [recipes, setRecipes] = useKV<Recipe[]>('recipes', []);
  const [products] = useKV<Product[]>('products', []);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    preparationTime: 15,
    price: 0,
    category: 'Entrante',
    ingredients: [] as RecipeIngredient[],
  });

  const resetForm = () => {
    setFormData({
      name: '',
      preparationTime: 15,
      price: 0,
      category: 'Entrante',
      ingredients: [],
    });
    setEditingRecipe(null);
  };

  const calculateCost = (ingredients: RecipeIngredient[]) => {
    return ingredients.reduce((total, ing) => {
      const product = products?.find((p) => p.id === ing.productId);
      return total + (product ? product.cost * ing.quantity : 0);
    }, 0);
  };

  const addIngredient = () => {
    const availableProducts = products?.filter((p) => p.category === 'ingredient') || [];
    if (availableProducts.length === 0) {
      toast.error('No hay ingredientes disponibles');
      return;
    }
    setFormData({
      ...formData,
      ingredients: [...formData.ingredients, { productId: availableProducts[0].id, quantity: 1 }],
    });
  };

  const updateIngredient = (index: number, field: keyof RecipeIngredient, value: string | number) => {
    const updated = [...formData.ingredients];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, ingredients: updated });
  };

  const removeIngredient = (index: number) => {
    setFormData({
      ...formData,
      ingredients: formData.ingredients.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.ingredients.length === 0) {
      toast.error('Agrega al menos un ingrediente');
      return;
    }

    if (editingRecipe) {
      setRecipes((current = []) =>
        current.map((r) => (r.id === editingRecipe.id ? { ...formData, id: r.id } : r))
      );
      toast.success('Receta actualizada');
    } else {
      const newRecipe: Recipe = {
        ...formData,
        id: Date.now().toString(),
      };
      setRecipes((current = []) => [...current, newRecipe]);
      toast.success('Receta creada');
    }

    setDialogOpen(false);
    resetForm();
  };

  const handleEdit = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setFormData({
      name: recipe.name,
      preparationTime: recipe.preparationTime,
      price: recipe.price,
      category: recipe.category,
      ingredients: recipe.ingredients,
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setRecipes((current = []) => current.filter((r) => r.id !== id));
    toast.success('Receta eliminada');
  };

  const getProductName = (productId: string) => {
    return products?.find((p) => p.id === productId)?.name || 'Desconocido';
  };

  const ingredients = products?.filter((p) => p.category === 'ingredient') || [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Gestión de Recetas</h2>
          <p className="text-sm text-muted-foreground">Crea y administra recetas del menú</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm} disabled={ingredients.length === 0}>
              <Plus className="mr-2" size={20} />
              Nueva Receta
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingRecipe ? 'Editar Receta' : 'Nueva Receta'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="name">Nombre</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="category">Categoría</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger id="category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Entrante">Entrante</SelectItem>
                      <SelectItem value="Principal">Principal</SelectItem>
                      <SelectItem value="Postre">Postre</SelectItem>
                      <SelectItem value="Bebida">Bebida</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="preparationTime">Tiempo de Preparación (min)</Label>
                  <Input
                    id="preparationTime"
                    type="number"
                    value={formData.preparationTime}
                    onChange={(e) => setFormData({ ...formData, preparationTime: parseInt(e.target.value) || 0 })}
                    required
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="price">Precio (€)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Label>Ingredientes</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addIngredient}>
                    <Plus size={16} className="mr-1" />
                    Agregar
                  </Button>
                </div>

                <div className="flex flex-col gap-2 border rounded-md p-3 max-h-64 overflow-y-auto">
                  {formData.ingredients.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No hay ingredientes. Haz clic en "Agregar" para comenzar.
                    </p>
                  ) : (
                    formData.ingredients.map((ing, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <Select
                          value={ing.productId}
                          onValueChange={(value) => updateIngredient(index, 'productId', value)}
                        >
                          <SelectTrigger className="flex-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ingredients.map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                {p.name} ({p.unit})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <Input
                          type="number"
                          step="0.01"
                          className="w-24"
                          value={ing.quantity}
                          onChange={(e) => updateIngredient(index, 'quantity', parseFloat(e.target.value) || 0)}
                          placeholder="Cant."
                        />

                        <Button type="button" variant="ghost" size="sm" onClick={() => removeIngredient(index)}>
                          <Minus size={16} />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-muted p-3 rounded-md">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Costo Total Ingredientes:</span>
                  <span>€{calculateCost(formData.ingredients).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="font-medium">Precio de Venta:</span>
                  <span>€{formData.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm mt-1 font-semibold">
                  <span>Margen:</span>
                  <span className={formData.price - calculateCost(formData.ingredients) > 0 ? 'text-green-600' : 'text-red-600'}>
                    €{(formData.price - calculateCost(formData.ingredients)).toFixed(2)}
                  </span>
                </div>
              </div>

              <Button type="submit" className="w-full mt-2">
                {editingRecipe ? 'Actualizar' : 'Crear'} Receta
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {ingredients.length === 0 && (
        <Card className="border-destructive">
          <CardContent className="py-6">
            <p className="text-destructive text-center">
              Debes crear productos de tipo "Ingrediente" antes de crear recetas
            </p>
          </CardContent>
        </Card>
      )}

      {(!recipes || recipes.length === 0) ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ForkKnife className="text-muted-foreground mb-4" size={48} />
            <p className="text-muted-foreground">No hay recetas registradas</p>
            <p className="text-sm text-muted-foreground">Crea tu primera receta para comenzar</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Recetas ({recipes?.length || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead>Ingredientes</TableHead>
                    <TableHead>Tiempo</TableHead>
                    <TableHead>Costo</TableHead>
                    <TableHead>Precio</TableHead>
                    <TableHead>Margen</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recipes?.map((recipe) => {
                    const cost = calculateCost(recipe.ingredients);
                    const margin = recipe.price - cost;
                    return (
                      <TableRow key={recipe.id}>
                        <TableCell className="font-medium">{recipe.name}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{recipe.category}</Badge>
                        </TableCell>
                        <TableCell>{recipe.ingredients.length}</TableCell>
                        <TableCell>{recipe.preparationTime} min</TableCell>
                        <TableCell>€{cost.toFixed(2)}</TableCell>
                        <TableCell>€{recipe.price.toFixed(2)}</TableCell>
                        <TableCell>
                          <span className={margin > 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                            €{margin.toFixed(2)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(recipe)}>
                              <Pencil size={16} />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(recipe.id)}>
                              <Trash size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
