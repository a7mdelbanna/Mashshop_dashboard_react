import { toast } from 'sonner';
import { 
  SpecialItem, 
  SpecialItemForCreateUpdateDto, 
  SpecialItemResponse, 
  SpecialItemListResponse 
} from '@/types/special-item';
import { API_BASE_URL } from '@/config/api';
import { authService } from '@/services/auth-service';

export const fetchSpecialItems = async (storeId: string): Promise<SpecialItem[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/SpecialItem/GetAllSpecialItems/1`, {
      headers: authService.getAuthHeaders(),
    });
    
    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }
    
    const data: SpecialItemListResponse = await response.json();
    if (data.result.code !== 200) {
      throw new Error(data.result.message);
    }
    
    return data.data;
  } catch (error) {
    console.error('[SpecialItemService] Error fetching special items:', error);
    toast.error('Failed to fetch special items');
    throw error;
  }
};

export const fetchActiveSpecialItems = async (storeId: string, onlyCurrentlyActive: boolean = true): Promise<SpecialItem[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/specialitem/active?storeId=${storeId}&onlyCurrentlyActive=${onlyCurrentlyActive}`, {
      headers: authService.getAuthHeaders(),
    });
    
    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }
    
    const data: SpecialItemListResponse = await response.json();
    if (data.result.code !== 200) {
      throw new Error(data.result.message);
    }
    
    return data.data;
  } catch (error) {
    console.error('[SpecialItemService] Error fetching active special items:', error);
    toast.error('Failed to fetch active special items');
    throw error;
  }
};

export const fetchSpecialItemById = async (storeId: string, specialItemId: number): Promise<SpecialItem> => {
  try {
    const response = await fetch(`${API_BASE_URL}/specialitem/${specialItemId}?storeId=${storeId}`, {
      headers: authService.getAuthHeaders(),
    });
    
    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }
    
    const data: SpecialItemResponse = await response.json();
    if (data.result.code !== 200) {
      throw new Error(data.result.message);
    }
    
    return data.data;
  } catch (error) {
    console.error('[SpecialItemService] Error fetching special item:', error);
    toast.error('Failed to fetch special item');
    throw error;
  }
};

export const createSpecialItem = async (storeId: string, dto: SpecialItemForCreateUpdateDto): Promise<SpecialItem> => {
  try {
    const response = await fetch(`${API_BASE_URL}/SpecialItem/CreateSpecialItem/1`, {
      method: 'POST',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify(dto),
    });
    
    if (!response.ok && response.status !== 201) {
      const errorText = await response.text();
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }
    
    const data: SpecialItemResponse = await response.json();
    if (data.result.code !== 200 && data.result.code !== 201) {
      throw new Error(data.result.message);
    }
    
    toast.success('Special item created successfully');
    return data.data;
  } catch (error) {
    console.error('[SpecialItemService] Error creating special item:', error);
    toast.error('Failed to create special item');
    throw error;
  }
};

export const updateSpecialItem = async (storeId: string, id: number, dto: SpecialItemForCreateUpdateDto): Promise<SpecialItem> => {
  try {
    const response = await fetch(`${API_BASE_URL}/SpecialItem/UpdateSpecialItem/1`, {
      method: 'PUT',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify(dto),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }
    
    const data: SpecialItemResponse = await response.json();
    if (data.result.code !== 200) {
      throw new Error(data.result.message);
    }
    
    toast.success('Special item updated successfully');
    return data.data;
  } catch (error) {
    console.error('[SpecialItemService] Error updating special item:', error);
    toast.error('Failed to update special item');
    throw error;
  }
};

export const deleteSpecialItem = async (storeId: string, specialItemId: number): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/SpecialItem/DeleteSpecialItem/${storeId}/${specialItemId}`, {
      method: 'DELETE',
      headers: authService.getAuthHeaders(),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }
    
    toast.success('Special item deleted successfully');
  } catch (error) {
    console.error('[SpecialItemService] Error deleting special item:', error);
    toast.error('Failed to delete special item');
    throw error;
  }
};

export const uploadSpecialItemImage = async (storeId: string, image: File): Promise<string> => {
  try {
    const formData = new FormData();
    formData.append('storeId', storeId);
    formData.append('image', image);

    const response = await fetch(`${API_BASE_URL}/specialitem/upload`, {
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
    
    const data = await response.json();
    
    // Handle different possible response formats
    if (data.result && (data.result.code === 200 || data.result.code === 201)) {
      // If it's a SpecialItemResponse with the new schema
      if (data.data && data.data.item) {
        return data.data.item.itemImageForSmallUnitUrl || data.data.item.itemImageUrl || '';
      }
      // If it's just a URL string response
      if (typeof data.data === 'string') {
        return data.data;
      }
      // If it's an object with imageUrl property
      if (data.data && data.data.imageUrl) {
        return data.data.imageUrl;
      }
    }
    
    // If the response format is just a URL string
    if (typeof data === 'string') {
      return data;
    }
    
    // If the response has an imageUrl property directly
    if (data.imageUrl) {
      return data.imageUrl;
    }
    
    throw new Error('Invalid response format from upload endpoint');
  } catch (error) {
    console.error('[SpecialItemService] Error uploading special item image:', error);
    throw error;
  }
};
