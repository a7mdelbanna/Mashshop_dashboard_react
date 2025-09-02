export type UserDto = {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
};

export type ChatMessageDto = {
  sender?: UserDto;
  receiver?: UserDto;
  receiverId?: string;
  senderId?: string;
  message?: string | null;
  imageUrl?: string | null;
  timestamp?: string;
  isSender?: boolean;
  isBotMessage?: boolean;
};

export type FullOrderDetailsDto = {
  id: number;
  // ...add fields as needed
};

export type ChatSessionDto = {
  id: number;
  customer: UserDto;
  lastMessage?: ChatMessageDto;
  orderId?: string | null;
  order?: FullOrderDetailsDto | null;
  issueType: string;
  isBotActive: boolean;
  isClosed: boolean;
  currentBotStep: number;
  createdAtDate: string;
  createdAtTime: string;
};
