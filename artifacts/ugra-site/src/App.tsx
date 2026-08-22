import { useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Check, Clock3, MapPin, Route as RouteIcon, X } from 'lucide-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient();

type RequestMode = 'now' | 'on-the-way';
type RequestStep = 'request' | 'phone' | 'price' | 'success';

const modeContent: Record<RequestMode, {
  label: string;
  eyebrow: string;
  description: string;
}> = {
  now: {
    label: 'Hemen UĞRA',
    eyebrow: 'Beklemeden halledelim',
    description: 'Aklındaki işi anlat. Yakınındaki uygun kişiyle hemen eşleştirelim.',
  },
  'on-the-way': {
    label: 'Geçerken UĞRA',
    eyebrow: 'Yol üstünde halledelim',
    description: 'Birinin rotasına eklenebilecek işi tarif et, zamanını iyi kullanalım.',
  },
};

function BrandLockup() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3.5 py-2" data-testid="brand-lockup">
      <span className="relative font-sans text-[1.35rem] font-extrabold tracking-[-0.08em] text-secondary-foreground">
        UĞRA<span className="ml-[2px] text-primary">.</span>
      </span>
      <span className="mt-0.5 h-2 w-2 rounded-full bg-secondary-foreground" aria-hidden="true" />
    </div>
  );
}

function ChoiceCard({
  mode,
  icon,
  onSelect,
}: {
  mode: RequestMode;
  icon: ReactNode;
  onSelect: (mode: RequestMode) => void;
}) {
  const content = modeContent[mode];

  return (
    <button
      type="button"
      onClick={() => onSelect(mode)}
      className="group relative flex min-h-[204px] w-full flex-col justify-between overflow-hidden rounded-[1.65rem] border border-foreground/10 bg-card p-6 text-left shadow-[0_12px_28px_hsl(256_24%_17%_/_0.04)] transition-all duration-500 hover:-translate-y-1 hover:border-primary/60 hover:shadow-[0_22px_48px_hsl(10_76%_57%_/_0.17)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background active:translate-y-0 sm:min-h-[226px] sm:p-7"
      data-testid={`button-select-${mode}`}
      aria-label={`${content.label} seçeneğini başlat`}
    >
      <span className="absolute -right-12 -top-14 h-36 w-36 rounded-full bg-accent/60 transition-transform duration-700 group-hover:scale-[1.7]" aria-hidden="true" />
      <span className="relative flex items-start justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-foreground text-background transition-colors duration-500 group-hover:bg-primary">
          {icon}
        </span>
        <ArrowRight className="mt-1 h-5 w-5 text-foreground/40 transition-all duration-500 group-hover:translate-x-1 group-hover:text-primary" strokeWidth={1.8} />
      </span>
      <span className="relative">
        <span className="mb-2 block font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          {content.eyebrow}
        </span>
        <span className="block font-serif text-[2rem] leading-none tracking-[-0.03em] text-foreground sm:text-[2.2rem]">
          {content.label}
        </span>
      </span>
    </button>
  );
}

function RequestFlow({
  mode,
  onClose,
}: {
  mode: RequestMode;
  onClose: () => void;
}) {
  const [step, setStep] = useState<RequestStep>('request');
  const [request, setRequest] = useState('');
  const [phone, setPhone] = useState('');
  const [price, setPrice] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [priceError, setPriceError] = useState('');
  const content = modeContent[mode];

  const stepNumber = step === 'request' ? 1 : step === 'phone' ? 2 : 3;

  const goBack = () => {
    if (step === 'phone') setStep('request');
    if (step === 'price') setStep('phone');
  };

  const handleRequestNext = () => {
    if (request.trim()) setStep('phone');
  };

  const handlePhoneNext = () => {
    const normalizedPhone = phone.replace(/\D/g, '');
    if (normalizedPhone.length < 10) {
      setPhoneError('Geçerli bir telefon numarası yazmalısın.');
      return;
    }
    setPhoneError('');
    setStep('price');
  };

  const handlePriceNext = () => {
    const amount = Number(price);
    if (!price || Number.isNaN(amount) || amount <= 0) {
      setPriceError('Bir teklif tutarı yazmalısın.');
      return;
    }
    setPriceError('');
    setStep('success');
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-foreground/40 p-0 backdrop-blur-[3px] sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-labelledby="request-flow-title">
      <div className="relative flex max-h-[min(780px,100dvh)] min-h-[min(680px,100dvh)] w-full flex-col overflow-hidden rounded-t-[2rem] bg-secondary text-secondary-foreground shadow-[0_24px_80px_hsl(256_24%_17%_/_0.26)] sm:min-h-0 sm:max-w-[690px] sm:rounded-[2rem]">
        <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-primary/20 blur-2xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full bg-accent/10 blur-2xl" aria-hidden="true" />

        <header className="relative flex items-center justify-between px-5 pb-3 pt-5 sm:px-8 sm:pt-7">
          <div className="flex items-center gap-3">
            {step !== 'request' && step !== 'success' ? (
              <button
                type="button"
                onClick={goBack}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-secondary-foreground/15 text-secondary-foreground/70 transition-colors hover:border-secondary-foreground/40 hover:text-secondary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                data-testid="button-flow-back"
                aria-label="Önceki adıma dön"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
              </button>
            ) : (
              <span className="h-9 w-9" aria-hidden="true" />
            )}
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-secondary-foreground/50" data-testid="text-flow-progress">
              {step === 'success' ? 'Tamamlandı' : `0${stepNumber} / 03`}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-secondary-foreground/15 text-secondary-foreground/70 transition-colors hover:border-secondary-foreground/40 hover:text-secondary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            data-testid="button-close-flow"
            aria-label="İsteği kapat"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </header>

        <div className="relative flex flex-1 flex-col px-6 pb-7 pt-8 sm:px-14 sm:pb-10 sm:pt-12">
          {step === 'request' && (
            <div className="animate-rise-in flex h-full flex-col" data-testid="step-request">
              <div className="mb-9">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-secondary-foreground/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-secondary-foreground/60">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                  {content.label}
                </div>
                <h1 id="request-flow-title" className="max-w-[530px] font-serif text-[3.35rem] leading-[.94] tracking-[-0.045em] sm:text-[4.5rem]">
                  Ne yapmak istiyorsun ?
                </h1>
                <p className="mt-5 max-w-[410px] text-sm leading-6 text-secondary-foreground/60 sm:text-[15px]">
                  {content.description}
                </p>
              </div>
              <div className="mt-auto">
                <label htmlFor="request-detail" className="mb-3 block font-mono text-[10px] uppercase tracking-[0.15em] text-secondary-foreground/50">
                  İşin kısa tarifi
                </label>
                <textarea
                  id="request-detail"
                  value={request}
                  onChange={(event) => setRequest(event.target.value)}
                  placeholder="Örn. Kadıköy’den bir paket alıp Beşiktaş’a bırakabilir misin?"
                  className="min-h-[134px] w-full resize-none rounded-2xl border border-secondary-foreground/15 bg-secondary-foreground/[.06] px-4 py-4 text-[15px] leading-6 text-secondary-foreground outline-none transition-colors placeholder:text-secondary-foreground/30 focus:border-primary focus:bg-secondary-foreground/[.1] focus:ring-1 focus:ring-primary sm:min-h-[148px]"
                  data-testid="input-request-detail"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleRequestNext}
                  disabled={!request.trim()}
                  className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-secondary disabled:cursor-not-allowed disabled:opacity-35"
                  data-testid="button-request-next"
                >
                  Devam et
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </div>
          )}

          {step === 'phone' && (
            <div className="animate-rise-in flex h-full flex-col" data-testid="step-phone">
              <div className="mb-9">
                <span className="mb-4 block font-mono text-[10px] uppercase tracking-[0.17em] text-secondary-foreground/50">İletişim bilgisi</span>
                <h1 id="request-flow-title" className="max-w-[490px] font-serif text-[3.35rem] leading-[.94] tracking-[-0.045em] sm:text-[4.5rem]">
                  Sana nasıl ulaşalım ?
                </h1>
                <p className="mt-5 max-w-[380px] text-sm leading-6 text-secondary-foreground/60">
                  Eşleştiğinde yalnızca bu talep için telefonunu kullanacağız.
                </p>
              </div>
              <div className="mt-auto">
                <label htmlFor="phone-number" className="mb-3 block font-mono text-[10px] uppercase tracking-[0.15em] text-secondary-foreground/50">
                  Telefon numaran
                </label>
                <input
                  id="phone-number"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    if (phoneError) setPhoneError('');
                  }}
                  placeholder="05__ ___ __ __"
                  className={`h-16 w-full rounded-2xl border bg-secondary-foreground/[.06] px-4 text-lg tracking-[0.04em] text-secondary-foreground outline-none transition-colors placeholder:text-secondary-foreground/30 focus:border-primary focus:bg-secondary-foreground/[.1] focus:ring-1 focus:ring-primary ${phoneError ? 'border-primary' : 'border-secondary-foreground/15'}`}
                  data-testid="input-phone-number"
                  autoFocus
                />
                {phoneError && <p className="mt-2 text-xs text-primary" data-testid="text-phone-error">{phoneError}</p>}
                <button
                  type="button"
                  onClick={handlePhoneNext}
                  className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-secondary"
                  data-testid="button-phone-next"
                >
                  Devam et
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </div>
          )}

          {step === 'price' && (
            <div className="animate-rise-in flex h-full flex-col" data-testid="step-price">
              <div className="mb-9">
                <span className="mb-4 block font-mono text-[10px] uppercase tracking-[0.17em] text-secondary-foreground/50">Son bir şey</span>
                <h1 id="request-flow-title" className="max-w-[480px] font-serif text-[3.35rem] leading-[.94] tracking-[-0.045em] sm:text-[4.5rem]">
                  Fiyat teklifin nedir?
                </h1>
                <p className="mt-5 max-w-[390px] text-sm leading-6 text-secondary-foreground/60">
                  Bu iş için düşündüğün tutarı yaz. Teklifin net olsun, işin de.
                </p>
              </div>
              <div className="mt-auto">
                <label htmlFor="price-amount" className="mb-3 block font-mono text-[10px] uppercase tracking-[0.15em] text-secondary-foreground/50">
                  Teklifin
                </label>
                <div className={`flex h-16 items-center rounded-2xl border bg-secondary-foreground/[.06] px-4 transition-colors focus-within:border-primary focus-within:bg-secondary-foreground/[.1] ${priceError ? 'border-primary' : 'border-secondary-foreground/15'}`}>
                  <input
                    id="price-amount"
                    type="number"
                    min="1"
                    step="1"
                    inputMode="decimal"
                    value={price}
                    onChange={(event) => {
                      setPrice(event.target.value);
                      if (priceError) setPriceError('');
                    }}
                    placeholder="200"
                    className="min-w-0 flex-1 bg-transparent text-2xl tracking-[-0.03em] text-secondary-foreground outline-none placeholder:text-secondary-foreground/25"
                    data-testid="input-price-amount"
                    autoFocus
                  />
                  <span className="font-mono text-xs text-secondary-foreground/45">TL</span>
                </div>
                {priceError && <p className="mt-2 text-xs text-primary" data-testid="text-price-error">{priceError}</p>}
                <button
                  type="button"
                  onClick={handlePriceNext}
                  className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-secondary"
                  data-testid="button-price-next"
                >
                  Talebi ilet
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="animate-rise-in flex h-full flex-col items-center justify-center text-center" data-testid="step-success">
              <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-accent text-foreground shadow-[0_0_0_12px_hsl(70_69%_69%_/_0.12)]">
                <Check className="h-9 w-9" strokeWidth={2.2} />
              </div>
              <span className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-secondary-foreground/50">Talebin alındı</span>
              <h1 id="request-flow-title" className="max-w-[440px] font-serif text-[3.6rem] leading-[.92] tracking-[-0.045em] sm:text-[4.6rem]">
                Şimdi sıra bizde.
              </h1>
              <p className="mt-6 max-w-[340px] text-sm leading-6 text-secondary-foreground/60">
                Uygun kişiyi bulduğumuzda verdiğin numaradan seni arayacağız.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-10 flex h-12 items-center justify-center rounded-full border border-secondary-foreground/20 px-7 text-sm font-bold text-secondary-foreground transition-colors hover:border-secondary-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                data-testid="button-success-close"
              >
                Kapat
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Home() {
  const [activeMode, setActiveMode] = useState<RequestMode | null>(null);

  return (
    <main className="grain relative min-h-[100dvh] overflow-hidden bg-background">
      <div className="pointer-events-none absolute left-[-90px] top-[18%] h-56 w-56 rounded-full bg-primary/10 blur-3xl sm:left-[-30px]" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-[-90px] right-[-70px] h-72 w-72 rounded-full bg-accent/40 blur-3xl" aria-hidden="true" />
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[1280px] flex-col px-5 pb-6 sm:px-8 lg:px-12">
        <header className="animate-rise-in flex items-center justify-between pb-4 pt-6 sm:pb-8 sm:pt-8">
          <BrandLockup />
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground" data-testid="status-availability">
            <span className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
            Şimdi açık
          </div>
        </header>

        <section className="flex flex-1 flex-col justify-center pb-10 pt-12 sm:pb-16 sm:pt-14 lg:pt-8">
          <div className="mx-auto w-full max-w-[880px]">
            <div className="animate-rise-in-delay-1 mb-8 flex items-center gap-3 sm:mb-10">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">İşin varsa</span>
              <span className="h-px w-12 bg-foreground/25" aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">bir yolu vardır</span>
            </div>
            <h1 className="animate-rise-in-delay-1 max-w-[820px] font-serif text-[4.6rem] leading-[.83] tracking-[-0.055em] text-foreground sm:text-[7.7rem] lg:text-[9.1rem]" data-testid="text-home-heading">
              Bir işi<br />
              <span className="italic text-primary">halletmenin</span><br />
              yolu.
            </h1>
            <div className="animate-rise-in-delay-2 mt-9 flex max-w-[430px] items-start gap-3 sm:mt-10">
              <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              <p className="text-sm leading-6 text-muted-foreground sm:text-[15px] sm:leading-7">
                Şimdi ihtiyacın olan bir iş ya da zaten gideceğin yolun üstünde bir rica. Anlat, birlikte çözelim.
              </p>
            </div>
          </div>

          <div className="animate-rise-in-delay-3 mx-auto mt-12 w-full max-w-[880px] sm:mt-16">
            <div className="mb-4 flex items-end justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Nasıl ilerleyelim?</span>
              <span className="font-mono text-[10px] text-muted-foreground/60">01 — 02</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <ChoiceCard mode="now" icon={<Clock3 className="h-5 w-5" strokeWidth={1.7} />} onSelect={setActiveMode} />
              <ChoiceCard mode="on-the-way" icon={<RouteIcon className="h-5 w-5" strokeWidth={1.7} />} onSelect={setActiveMode} />
            </div>
          </div>
        </section>

        <footer className="flex items-center justify-between border-t border-foreground/10 py-5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground sm:py-6">
          <span data-testid="text-footer-city">İstanbul ve çevresi</span>
          <span data-testid="text-footer-note">İnsan eliyle, özenle</span>
        </footer>
      </div>

      {activeMode && <RequestFlow mode={activeMode} onClose={() => setActiveMode(null)} />}
    </main>
  );
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;