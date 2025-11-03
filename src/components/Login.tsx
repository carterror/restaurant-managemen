import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { UserCircle } from '@phosphor-icons/react';
import { ROLE_CODES, type UserRole } from '@/lib/types';
import { toast } from 'sonner';

interface LoginProps {
  onLogin: (role: UserRole, name: string) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Por favor ingresa tu nombre');
      return;
    }

    const role = Object.entries(ROLE_CODES).find(([_, roleCode]) => roleCode === code.toUpperCase())?.[0] as UserRole;
    
    if (role) {
      onLogin(role, name.trim());
      toast.success(`Bienvenido, ${name}!`);
    } else {
      toast.error('Código inválido');
      setCode('');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <UserCircle className="text-primary" size={40} />
            </div>
          </div>
          <CardTitle className="text-2xl">RestaurantOS</CardTitle>
          <CardDescription>
            Sistema de Gestión Restaurante
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Nombre</Label>
              <Input
                id="name"
                type="text"
                placeholder="Tu nombre"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>
            
            <div className="flex flex-col gap-2">
              <Label htmlFor="code">Código de Acceso</Label>
              <Input
                id="code"
                type="password"
                placeholder="Ingresa tu código"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoComplete="off"
              />
            </div>

            <Button type="submit" className="w-full mt-2">
              Ingresar
            </Button>

            <div className="mt-4 p-3 bg-muted rounded-md text-xs text-muted-foreground">
              <p className="font-medium mb-1">Códigos de prueba:</p>
              <p>Admin: ADMIN2024</p>
              <p>Cocina: COCINA2024</p>
              <p>Mesero: MESERO2024</p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
