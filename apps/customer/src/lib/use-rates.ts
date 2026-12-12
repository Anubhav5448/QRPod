'use client';

import { useEffect, useState } from 'react';
import { api } from './api';

export function useRates(qrToken: string) {
  const [rates, setRates] = useState<{
    taxRate: number;
    serviceChargeRate: number;
  } | null>(null);

  useEffect(() => {
    api
      .get(`/public/qr/${qrToken}`)
      .then((res) => setRates(res.data?.data?.restaurant ?? null))
      .catch(() => {});
  }, [qrToken]);

  return rates;
}
