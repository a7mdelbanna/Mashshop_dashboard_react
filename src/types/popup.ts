export interface Popup {
  id: number;
  storeId: string;
  title: string;
  type: PopupType;
  targetId?: number;
  imageURL?: string;
  imagePath?: string;
  imageFileLength?: number;
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export enum PopupType {
  Items = 1,
  Categories = 2,
  Companies = 3,
  Offeres = 4,
  SpecialOffers = 5,
  Spotlights = 6,
}

export interface PopupForCreateDto {
  title: string;
  type: PopupType;
  targetId?: number;
  image?: File;
}

export interface PopupForUpdateDto {
  title: string;
  type: PopupType;
  targetId?: number;
}

export interface PopupResponse {
  result: {
    code: number;
    message: string;
  };
  data: Popup;
}

export interface PopupTargetEntity {
  id: number;
  nameEN: string;
  nameAR: string;
}
