import { Landmark } from 'lucide-react';

export function Header() {
  return (
    <header className="py-8">
      <div className="container mx-auto flex items-center gap-4">
        <Landmark className="h-10 w-10 text-primary" />
        <h1 className="text-4xl font-headline font-bold text-primary">
          FD CalcZ
        </h1>
      </div>
    </header>
  );
}
