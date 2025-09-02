export interface SpecialItemUnit {
  id: number;
  nameAR: string;
  nameEN?: string;
  amount: number;
}

export interface SpecialItemCategory {
  id: number;
  nameAR: string;
  nameEN?: string;
  arrange: number;
  categoryImagePath?: string;
}

export interface SpecialItemCompany {
  id: number;
  nameAr: string;
  nameEn?: string;
  imagePath?: string;
}

export interface SpecialItemProduct {
  id: number;
  nameEN: string;
  nameAR: string;
  descriptionEN?: string;
  descriptionAR?: string;
  itemImageUrl?: string;
  itemImageForBigUnit?: string;
  itemImageForBigUnitUrl?: string;
  itemImageForSmallUnit?: string;
  itemImageForSmallUnitUrl?: string;
  itemAmount: number;
  bigUnit?: SpecialItemUnit;
  bigUnitPrice?: number;
  bigUnitSpecialPrice?: number;
  smallUnit?: SpecialItemUnit;
  smallUnitPrice: number;
  smallUnitSpecialPrice?: number;
  taxPrcent: number;
  vatPrcent: number;
  calories: number;
  protein: number;
  fat: number;
  carbohydrates: number;
  expiration: number;
  expirationType: string;
  isSoldByWeight: boolean;
  mainCategory?: SpecialItemCategory;
  subCategory?: SpecialItemCategory;
  company?: SpecialItemCompany;
  category?: SpecialItemCategory;
  tags: any[];
  notices: any[];
  flavours: any[];
  isActive: boolean;
}

export interface SpecialItem {
  id: number;
  item: SpecialItemProduct;
  titleEN: string;
  titleAR: string;
  descriptionEN: string;
  descriptionAR: string;
  originalPrice: number;
  discountedPrice: number;
  discountPercentage: number;
  startDate: string;
  endDate: string;
  isUsingBigUnit: boolean;
  priority: number;
  isPromoted: boolean;
  isActive: boolean;
  isCurrentlyActive: boolean;
  remainingTimeInSeconds: number;
  countdownTime: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    totalSeconds: number;
  };
}

export interface SpecialItemForCreateUpdateDto {
  id?: number;
  itemId: number;
  titleEN?: string;
  titleAR?: string;
  descriptionEN?: string;
  descriptionAR?: string;
  originalPrice: number;
  discountedPrice: number;
  startDate: string;
  endDate: string;
  isUsingBigUnit: boolean;
  priority: number;
  isPromoted: boolean;
}

export interface SpecialItemResponse {
  result: {
    code: number;
    message: string;
  };
  data: SpecialItem;
}

export interface SpecialItemListResponse {
  result: {
    code: number;
    message: string;
  };
  data: SpecialItem[];
}
