import { ChatSessionDto, ChatMessageDto } from '../types/chat';
import { ResponseResult } from '../types/api';
import { apiClient } from './api-service';

export const getAllChatSessions = (storeId: string) =>
  apiClient(`/RetailAPI/Admin/Chat/GetAllChatSessions/${storeId}`) as Promise<ResponseResult<ChatSessionDto[]>>;

export const getMessagesBySession = (storeId: string, sessionId: string) =>
  apiClient(`/RetailAPI/Chat/GetPreviousMessagesBySessionId/${storeId}/${sessionId}`) as Promise<ResponseResult<ChatMessageDto[]>>;

export const closeSession = (storeId: string, sessionId: string) =>
  apiClient(`/RetailAPI/Admin/Chat/CloseSession/${storeId}/${sessionId}`, { method: 'PUT' });

export const uploadChatImage = (storeId: string, data: FormData) =>
  apiClient(`/RetailAPI/Chat/UploadChatImage/${storeId}`, { method: 'POST', body: data });
