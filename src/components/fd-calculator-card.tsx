'use client';

import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { IndianRupee, Percent, Calendar, RefreshCcw, Lightbulb, PieChart, LoaderCircle } from 'lucide-react';
import { Pie, PieChart as RechartsPieChart } from 'recharts';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { fetchOptimalFDTips } from '@/app/actions';

const formSchema = z.object({
  principal: z.coerce.number().min(1000, { message: 'Principal must be at least ₹1,000' }),
  rate: z.coerce.number().min(0.1, { message: 'Interest rate must be positive' }).max(25, { message: 'Rate cannot exceed 25%' }),
  years: z.coerce.number().min(0.5, { message: 'Tenure must be at least 6 months' }).max(50, { message: 'Tenure cannot exceed 50 years' }),
  compoundingFrequency: z.coerce.number(),
});

type FormValues = z.infer<typeof formSchema>;

type CalculationResult = {
  principal: number;
  maturityValue: number;
  totalInterest: number;
};

const compoundingOptions = [
  { label: 'Annually', value: 1 },
  { label: 'Half-Yearly', value: 2 },
  { label: 'Quarterly', value: 4 },
  { label: 'Monthly', value: 12 },
];

const chartConfig = {
  principal: {
    label: 'Principal',
  },
  interest: {
    label: 'Interest',
  },
} satisfies ChartConfig;

export function FDCalculatorCard() {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [aiTips, setAiTips] = useState({ loading: false, data: null as string | null, error: null as string | null });
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      principal: 50000,
      rate: 6.5,
      years: 5,
      compoundingFrequency: 1,
    },
  });

  function onSubmit(values: FormValues) {
    const { principal, rate, years, compoundingFrequency } = values;
    const r = rate / 100;
    const n = compoundingFrequency;
    const t = years;

    const maturityValue = principal * Math.pow(1 + r / n, n * t);
    const totalInterest = maturityValue - principal;

    setResult({
      principal,
      maturityValue,
      totalInterest,
    });
    setAiTips({ loading: false, data: null, error: null });
  }

  function handleReset() {
    form.reset();
    setResult(null);
    setAiTips({ loading: false, data: null, error: null });
  }
  
  async function handleGetAITips() {
    const { principal, rate } = form.getValues();
    if (!principal || !rate) {
        toast({
            variant: "destructive",
            title: "Missing Information",
            description: "Please enter Principal Amount and Interest Rate to get tips.",
        })
        return;
    }

    setAiTips({ loading: true, data: null, error: null });
    const response = await fetchOptimalFDTips({ fdAmount: principal, currentInterestRate: rate });

    if (response.success && response.data) {
        setAiTips({ loading: false, data: response.data.optimalFdPeriods, error: null });
    } else {
        setAiTips({ loading: false, data: null, error: response.error || 'An unknown error occurred.' });
        toast({
            variant: "destructive",
            title: "AI Tip Generation Failed",
            description: response.error,
        })
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };
  
  const chartData = result ? [
    { name: 'principal', value: result.principal, fill: 'hsl(var(--chart-2))' },
    { name: 'interest', value: result.totalInterest, fill: 'hsl(var(--chart-1))' },
  ] : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      <Card className="lg:col-span-2 shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">FD Calculator</CardTitle>
          <CardDescription>Estimate your Fixed Deposit returns.</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="principal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Principal Amount</FormLabel>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <FormControl>
                        <Input type="number" placeholder="50,000" className="pl-10" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="rate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Annual Interest Rate</FormLabel>
                     <div className="relative">
                      <Percent className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="6.5" className="pr-10" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="years"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tenure (in years)</FormLabel>
                     <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <FormControl>
                        <Input type="number" step="0.5" placeholder="5" className="pl-10" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="compoundingFrequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Compounding Frequency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={String(field.value)}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select compounding frequency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {compoundingOptions.map(opt => (
                           <SelectItem key={opt.value} value={String(opt.value)}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button type="button" variant="ghost" onClick={handleReset}>
                <RefreshCcw className="mr-2 h-4 w-4" />
                Reset
              </Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90">Calculate</Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <div className="lg:col-span-3 space-y-8">
        <Card className="shadow-lg">
            {result ? (
                <>
                <CardHeader>
                    <CardTitle className="font-headline text-3xl">Calculation Results</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    <div className="space-y-4 text-center md:text-left">
                        <div>
                            <p className="text-sm text-muted-foreground">Invested Amount</p>
                            <p className="text-2xl font-semibold">{formatCurrency(result.principal)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Total Interest</p>
                            <p className="text-2xl font-semibold text-primary">{formatCurrency(result.totalInterest)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Maturity Value</p>
                            <p className="text-3xl font-bold text-accent">{formatCurrency(result.maturityValue)}</p>
                        </div>
                    </div>
                    <div>
                    {isClient && <ChartContainer config={chartConfig} className="mx-auto aspect-square h-[250px]">
                      <RechartsPieChart>
                        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel indicator="dot" />} />
                        <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={60} strokeWidth={5}>
                           {chartData.map((entry, index) => (
                            <g key={`cell-${index}`}>
                              <defs>
                                <linearGradient id={`gradient-${entry.name}`} x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor={entry.fill} stopOpacity={0.4} />
                                  <stop offset="100%" stopColor={entry.fill} stopOpacity={1} />
                                </linearGradient>
                              </defs>
                              <path fill={`url(#gradient-${entry.name})`} d={(RechartsPieChart.getDerivedStateFromProps({data: chartData}, {activeIndex: 0}) as any).data[index].path} />
                            </g>
                          ))}
                        </Pie>
                      </RechartsPieChart>
                    </ChartContainer>}
                    </div>
                </CardContent>
                </>
            ) : (
                <CardContent className="flex flex-col items-center justify-center min-h-[400px] text-center">
                    <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                        <PieChart className="w-12 h-12 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold text-muted-foreground">Your results will appear here</h3>
                    <p className="text-sm text-muted-foreground mt-1">Fill in the details and click calculate.</p>
                </CardContent>
            )}
        </Card>
        
        {result && (
            <Card className="shadow-lg">
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Lightbulb className="h-6 w-6 text-accent"/>
                        <CardTitle className="font-headline text-2xl text-accent">AI-Powered Tips</CardTitle>
                    </div>
                    <CardDescription>Get AI suggestions for optimal investment periods.</CardDescription>
                </CardHeader>
                <CardContent>
                    {aiTips.loading ? (
                         <div className="flex items-center justify-center min-h-[100px]">
                            <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
                         </div>
                    ) : aiTips.data ? (
                        <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap rounded-md border bg-secondary/30 p-4 font-body">
                            <h4 className="font-bold">Optimal FD Periods:</h4>
                            {aiTips.data}
                        </div>
                    ) : (
                        <div className="text-center text-muted-foreground p-4">
                           {aiTips.error ? (
                                <p className="text-destructive">{aiTips.error}</p>
                           ) : (
                                <p>Click the button below to get personalized tips.</p>
                           )}
                        </div>
                    )}
                </CardContent>
                <CardFooter>
                    <Button onClick={handleGetAITips} disabled={aiTips.loading} variant="outline" className="text-accent border-accent hover:bg-accent hover:text-accent-foreground">
                        {aiTips.loading ? (
                            <>
                                <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Lightbulb className="mr-2 h-4 w-4" />
                                Get AI Tips
                            </>
                        )}
                    </Button>
                </CardFooter>
            </Card>
        )}
      </div>
    </div>
  );
}
