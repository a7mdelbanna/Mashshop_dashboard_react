import React from 'react';
import { useFormContext } from 'react-hook-form';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import CategoryMultiSelect from '../categories/CategoryMultiSelect';
import { Category } from '@/types/category';
import { fetchCategories } from '@/services/category-service';

export type FormValues = {
  nameEn: string;
  nameAr: string;
  noteEN?: string;
  noteAR?: string;
  categoryIds: number[];
};

const CompanyFormFields = () => {
  const form = useFormContext<FormValues>();
  const [categories, setCategories] = React.useState<Category[]>([]);

  React.useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch((err) => {
        console.error("Failed to fetch categories:", err);
      });
  }, []);
  
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="nameEn"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Company Name (English)</FormLabel>
            <FormControl>
              <Input placeholder="Enter company name in English" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <FormField
        control={form.control}
        name="nameAr"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Company Name (Arabic)</FormLabel>
            <FormControl>
              <Input placeholder="Enter company name in Arabic" {...field}  />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <FormField
        control={form.control}
        name="noteEN"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Note (English)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Enter notes in English" 
                {...field} 
                className="min-h-[100px]"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <FormField
        control={form.control}
        name="noteAR"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Note (Arabic)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Enter notes in Arabic" 
                {...field} 
                className="min-h-[100px]"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="categoryIds"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Categories
              <span style={{ marginLeft: 8, fontWeight: "bold" }}>
                {Array.isArray(field.value) && field.value.length > 0
                  ? `(${field.value.length} selected)`
                  : ""}
              </span>
            </FormLabel>
            <FormControl>
              <CategoryMultiSelect
                value={field.value ?? []}
                onChange={field.onChange}
                options={categories.map((c) => ({
                  value: c.id,
                  label: `${c.nameEN} / ${c.nameAR}`,
                }))}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
    </div>
  );
};

export default CompanyFormFields;
