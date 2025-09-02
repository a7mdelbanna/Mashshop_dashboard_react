import { toast } from 'sonner';
import { Popup, PopupType, PopupForCreateDto, PopupForUpdateDto, PopupResponse } from '@/types/popup';
import { API_BASE_URL } from '@/config/api';
import { authService } from '@/services/auth-service';

// Helper function to convert string type to PopupType enum
const convertStringToPopupType = (typeString: string): PopupType => {
  switch (typeString.toLowerCase()) {
    case 'items':
      return PopupType.Items;
    case 'categories':
      return PopupType.Categories;
    case 'companies':
      return PopupType.Companies;
    case 'offeres':
    case 'offers':
      return PopupType.Offeres;
    case 'specialoffers':
    case 'special offers':
      return PopupType.SpecialOffers;
    case 'spotlights':
      return PopupType.Spotlights;
    default:
      return PopupType.Items; // Default fallback
  }
};

// Helper function to normalize popup data
const normalizePopupData = (popup: any): Popup => {
  return {
    ...popup,
    type: typeof popup.type === 'string' ? convertStringToPopupType(popup.type) : popup.type,
  };
};

export const fetchActivePopup = async (storeId: string): Promise<Popup | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/Popup/GetPopup/1`, {
      headers: authService.getAuthHeaders(),
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        return null; // No active popup
      }
      throw new Error(`API request failed with status ${response.status}`);
    }
    
    const data: PopupResponse = await response.json();
    if (data.result.code !== 200) {
      throw new Error(data.result.message);
    }
    
    return normalizePopupData(data.data);
  } catch (error) {
    console.error('[PopupService] Error fetching active popup:', error);
    return null;
  }
};

export const getValidPopupId = async (): Promise<number> => {
  try {
    const response = await fetch(`${API_BASE_URL}/Popup/GetValidId/1`, {
      headers: authService.getAuthHeaders(),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }
    return await response.json();
  } catch (error) {
    toast.error('Failed to get valid offer ID');
    throw error;
  }
};

export const activatePopup = async (storeId: string, dto: PopupForCreateDto): Promise<Popup> => {
  try {
    const validId = await getValidPopupId();
    const popupWithId = { ...dto, id: validId };
    const response = await fetch(`${API_BASE_URL}/Popup/ActivatePopup/1`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authService.getToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(popupWithId),
    });
    
    if (!response.ok && response.status !== 201) {
      const errorText = await response.text();
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }
    
    const data: PopupResponse = await response.json();
    if (data.result.code !== 200 && data.result.code !== 201) {
      throw new Error(data.result.message);
    }
    
    toast.success('Popup activated successfully');
    return normalizePopupData(data.data);
  } catch (error) {
    console.error('[PopupService] Error activating popup:', error);
    toast.error('Failed to activate popup');
    throw error;
  }
};

export const updatePopup = async (storeId: string, dto: PopupForUpdateDto): Promise<Popup> => {
  try {
    const response = await fetch(`${API_BASE_URL}/Popup/UpdatePopup/1`, {
      method: 'PUT',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify(dto),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }
    
    const data: PopupResponse = await response.json();
    if (data.result.code !== 200) {
      throw new Error(data.result.message);
    }
    
    toast.success('Popup updated successfully');
    return normalizePopupData(data.data);
  } catch (error) {
    console.error('[PopupService] Error updating popup:', error);
    toast.error('Failed to update popup');
    throw error;
  }
};

export const deactivatePopup = async (storeId: string): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/Popup/DeactivatePopup/1`, {
      method: 'DELETE',
      headers: authService.getAuthHeaders(),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }
    
    toast.success('Popup deactivated successfully');
  } catch (error) {
    console.error('[PopupService] Error deactivating popup:', error);
    toast.error('Failed to deactivate popup');
    throw error;
  }
};

export const uploadPopupImage = async (storeId: string, image: File, popupId: number): Promise<Popup> => {
  try {
    const formData = new FormData();
    formData.append('image', image);
    formData.append('id', popupId.toString());

    const response = await fetch(`${API_BASE_URL}/Popup/UploadPopupImage/1`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authService.getToken()}`,
      },
      body: formData,
    });
    
    if (!response.ok && response.status !== 201) {
      const errorText = await response.text();
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }
    
    const data: PopupResponse = await response.json();
    if (data.result.code !== 200 && data.result.code !== 201) {
      throw new Error(data.result.message);
    }
    
    return normalizePopupData(data.data);
  } catch (error) {
    console.error('[PopupService] Error uploading popup image:', error);
    throw error;
  }
};
