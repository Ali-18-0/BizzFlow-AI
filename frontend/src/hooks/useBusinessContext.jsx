import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { aiService } from '../services/aiService';
import { businessService } from '../services/businessService';
import { MOCK_AI_STATUS } from '../services/mockData';
import { useAuth } from './useAuth';

const BusinessContext = createContext(null);

export function BusinessProvider({ children }) {
  const { user } = useAuth();
  const [business, setBusiness] = useState(null);
  const [aiStatus, setAiStatus] = useState(MOCK_AI_STATUS);
  const [loading, setLoading] = useState(false);

  const refreshBusiness = useCallback(async () => {
    if (!user || user.role === 'SYSTEM_ADMIN' || !user.business_id) {
      setBusiness(null);
      return;
    }
    setLoading(true);
    try {
      const [biz, ai] = await Promise.all([
        businessService.getMe(),
        aiService.getStatus().catch(() => MOCK_AI_STATUS),
      ]);
      setBusiness(biz);
      setAiStatus(ai);
    } catch {
      setBusiness(null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshBusiness();
  }, [refreshBusiness]);

  return (
    <BusinessContext.Provider value={{ business, setBusiness, aiStatus, setAiStatus, loading, refreshBusiness }}>
      {children}
    </BusinessContext.Provider>
  );
}

export function useBusinessContext() {
  const ctx = useContext(BusinessContext);
  if (!ctx) throw new Error('useBusinessContext must be used within BusinessProvider');
  return ctx;
}
