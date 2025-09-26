import { Header } from '@/components/header';
import { FDCalculatorCard } from '@/components/fd-calculator-card';

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto px-4 pb-12">
        <FDCalculatorCard />
      </main>
    </div>
  );
}
