import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { fetchCompanies } from '@/services/company-service'; // Adjust path as needed

interface Option {
  id: number;
  name: string;
}

export const useCompanies = () => {
  const [companies, setCompanies] = useState<Option[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const result = await fetchCompanies();
        setCompanies(result.map(c => ({ id: c.id, name: c.nameEn || c.nameAr })));
      } catch (error) {
        console.error('Failed to fetch companies:', error);
        toast.error('Failed to load companies');
      } finally {
        setLoading(false);
      }
    };

    loadCompanies();
  }, []);

  return { companies, loading };
};
