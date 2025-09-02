import { toast } from 'sonner';
import { PopupTargetEntity, PopupType } from '@/types/popup';
import { API_BASE_URL } from '@/config/api';
import { authService } from '@/services/auth-service';
import { fetchProducts } from '@/services/product-service';
import { fetchCategories } from '@/services/category-service';
import { fetchCompanies } from '@/services/company-service';
import { getAllOffers } from '@/services/offer-service';
import { fetchSpecialItems } from '@/services/special-item-service';

export const fetchPopupTargetEntities = async (
  storeId: string,
  type: PopupType
): Promise<PopupTargetEntity[]> => {
  try {
    let entities: PopupTargetEntity[] = [];

    switch (type) {
      case PopupType.Items: {
        const products = await fetchProducts({ page: 1, pageSize: 1000 });
        entities = products.data.map(product => ({
          id: product.id,
          nameEN: product.nameEN,
          nameAR: product.nameAR,
        }));
        break;
      }

      case PopupType.Categories: {
        const categories = await fetchCategories();
        entities = categories.map(category => ({
          id: category.id,
          nameEN: category.nameEN,
          nameAR: category.nameAR,
        }));
        break;
      }

      case PopupType.Companies: {
        const companies = await fetchCompanies();
        entities = companies.map(company => ({
          id: company.id,
          nameEN: company.nameEn,
          nameAR: company.nameAr,
        }));
        break;
      }

      case PopupType.Offeres: {
        const offersResponse = await getAllOffers();
        entities = offersResponse.data.map(offer => ({
          id: offer.id,
          nameEN: offer.nameEN,
          nameAR: offer.nameAR,
        }));
        break;
      }

      case PopupType.SpecialOffers: {
        const specialItems = await fetchSpecialItems(storeId);
        entities = specialItems.map(item => ({
          id: item.id,
          nameEN: item.titleEN,
          nameAR: item.titleAR,
        }));
        break;
      }

      case PopupType.Spotlights: {
        // Fetch spotlight entities
        const response = await fetch(`${API_BASE_URL}/Spotlight/GetAllSpotlights/${storeId}`, {
          headers: authService.getAuthHeaders(),
        });
        
        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }
        
        const data = await response.json();
        if (data.result.code !== 200) {
          throw new Error(data.result.message);
        }
        
        entities = data.data.map((spotlight: any) => ({
          id: spotlight.id,
          nameEN: spotlight.nameEN || spotlight.title || `Spotlight ${spotlight.id}`,
          nameAR: spotlight.nameAR || spotlight.titleAR || `الإعلان ${spotlight.id}`,
        }));
        break;
      }

      default:
        entities = [];
    }

    return entities;
  } catch (error) {
    console.error('[PopupTargetService] Error fetching target entities:', error);
    toast.error('Failed to load target entities');
    throw error;
  }
};

export const getPopupTypeLabel = (type: PopupType, t: (key: string) => string): string => {
  switch (type) {
    case PopupType.Items:
      return t("items");
    case PopupType.Categories:
      return t("categories");
    case PopupType.Companies:
      return t("companies");
    case PopupType.Offeres:
      return t("offers");
    case PopupType.SpecialOffers:
      return t("specialOffers");
    case PopupType.Spotlights:
      return t("spotlights");
    default:
      return "";
  }
};
