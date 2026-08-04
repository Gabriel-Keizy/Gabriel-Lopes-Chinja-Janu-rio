import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  flag: string;
  rateToAOA: number; // How many units of this currency equals 1 AOA (or rateFromAOA)
  aOAPerUnit: number; // How many AOA equals 1 unit of this currency
}

export const SUPPORTED_CURRENCIES: Currency[] = [
  { code: 'AOA', name: 'Kwanza Angolano', symbol: 'Kz', flag: '🇦🇴', rateToAOA: 1, aOAPerUnit: 1 },
  { code: 'USD', name: 'Dólar Americano', symbol: '$', flag: '🇺🇸', rateToAOA: 0.001075, aOAPerUnit: 930 },
  { code: 'EUR', name: 'Euro', symbol: '€', flag: '🇪🇺', rateToAOA: 0.00099, aOAPerUnit: 1010 },
  { code: 'GBP', name: 'Libras Esterlinas', symbol: '£', flag: '🇬🇧', rateToAOA: 0.00084, aOAPerUnit: 1190 },
  { code: 'BRL', name: 'Real Brasileiro', symbol: 'R$', flag: '🇧🇷', rateToAOA: 0.00595, aOAPerUnit: 168 },
  { code: 'MZN', name: 'Metical Moçambicano', symbol: 'MT', flag: '🇲🇿', rateToAOA: 0.0689, aOAPerUnit: 14.5 },
  { code: 'ZAR', name: 'Rand Sul-Africano', symbol: 'R', flag: '🇿🇦', rateToAOA: 0.0196, aOAPerUnit: 51 }
];

interface CurrencyContextType {
  selectedCurrency: Currency;
  currencies: Currency[];
  setCurrencyByCode: (code: string) => void;
  formatPrice: (priceInAOA: number) => string;
  convertPrice: (priceInAOA: number) => number;
  isLoadingRates: boolean;
  detectedLocation?: string;
  lastUpdatedRates?: string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currencies, setCurrencies] = useState<Currency[]>(SUPPORTED_CURRENCIES);
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(() => {
    const saved = localStorage.getItem('zunga_selected_currency');
    if (saved) {
      const matched = SUPPORTED_CURRENCIES.find(c => c.code === saved);
      if (matched) return matched;
    }
    return SUPPORTED_CURRENCIES[0]; // Default AOA
  });

  const [isLoadingRates, setIsLoadingRates] = useState<boolean>(false);
  const [detectedLocation, setDetectedLocation] = useState<string>('');
  const [lastUpdatedRates, setLastUpdatedRates] = useState<string>('');

  // 1. Fetch Live Exchange Rates from API
  useEffect(() => {
    const fetchRates = async () => {
      setIsLoadingRates(true);
      try {
        const response = await fetch('https://open.er-api.com/v6/latest/USD');
        if (response.ok) {
          const data = await response.json();
          if (data && data.rates && data.rates.AOA) {
            const usdToAoa = data.rates.AOA; // e.g. 930
            
            const updated = SUPPORTED_CURRENCIES.map(c => {
              if (c.code === 'AOA') return c;
              
              // Rates relative to USD in the response
              const rateInUSD = data.rates[c.code];
              if (rateInUSD) {
                // c.code rate relative to AOA
                // 1 AOA = (1 / usdToAoa) * rateInUSD
                const rateToAOA = rateInUSD / usdToAoa;
                const aOAPerUnit = usdToAoa / rateInUSD;
                return {
                  ...c,
                  rateToAOA,
                  aOAPerUnit: Math.round(aOAPerUnit * 100) / 100
                };
              }
              return c;
            });

            setCurrencies(updated);
            setLastUpdatedRates(new Date().toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' }));
            
            // Keep selected currency synced with updated rates
            const currentCode = selectedCurrency.code;
            const newlyUpdatedSelected = updated.find(c => c.code === currentCode);
            if (newlyUpdatedSelected) {
              setSelectedCurrency(newlyUpdatedSelected);
            }
          }
        }
      } catch (err) {
        console.warn('Unable to fetch live exchange rates, using default AOA rate matrix.', err);
      } finally {
        setIsLoadingRates(false);
      }
    };

    fetchRates();
  }, []);

  // 2. Detect Geolocation / Browser Locale to suggest currency
  useEffect(() => {
    if (!localStorage.getItem('zunga_selected_currency')) {
      try {
        const userLang = navigator.language || '';
        if (userLang.startsWith('en-US')) {
          const usd = SUPPORTED_CURRENCIES.find(c => c.code === 'USD');
          if (usd) {
            setSelectedCurrency(usd);
            setDetectedLocation('EUA / Internacional (Auto-detetado)');
          }
        } else if (userLang.startsWith('pt-BR')) {
          const brl = SUPPORTED_CURRENCIES.find(c => c.code === 'BRL');
          if (brl) {
            setSelectedCurrency(brl);
            setDetectedLocation('Brasil (Auto-detetado)');
          }
        } else if (userLang.startsWith('pt-PT') || userLang.includes('ES') || userLang.includes('FR')) {
          const eur = SUPPORTED_CURRENCIES.find(c => c.code === 'EUR');
          if (eur) {
            setSelectedCurrency(eur);
            setDetectedLocation('Europa (Auto-detetado)');
          }
        } else {
          setDetectedLocation('Angola (Predefinição)');
        }
      } catch (e) {
        console.error('Geolocation detection silent error', e);
      }
    }
  }, []);

  const setCurrencyByCode = (code: string) => {
    const found = currencies.find(c => c.code === code);
    if (found) {
      setSelectedCurrency(found);
      localStorage.setItem('zunga_selected_currency', code);
    }
  };

  const convertPrice = (priceInAOA: number): number => {
    if (selectedCurrency.code === 'AOA') return priceInAOA;
    return priceInAOA * selectedCurrency.rateToAOA;
  };

  const formatPrice = (priceInAOA: number): string => {
    if (selectedCurrency.code === 'AOA') {
      return `${priceInAOA.toLocaleString('pt-AO')} Kz`;
    }

    const converted = convertPrice(priceInAOA);
    const formattedVal = converted.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    return `${selectedCurrency.symbol} ${formattedVal} ${selectedCurrency.code}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        selectedCurrency,
        currencies,
        setCurrencyByCode,
        formatPrice,
        convertPrice,
        isLoadingRates,
        detectedLocation,
        lastUpdatedRates
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
