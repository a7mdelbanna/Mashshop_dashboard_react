

import * as signalR from '@microsoft/signalr';

// Helper to get the JWT token (customize as needed)
function getToken() {
  return localStorage.getItem('auth_token'); // Or your auth storage
}

// Create the connection
export const createChatHubConnection = (token?: string) => {
  return new signalR.HubConnectionBuilder()
    .withUrl("http://modytest-002-site3.atempurl.com/chathub", {
      accessTokenFactory: () => {
        return token || getToken() || '';
      },
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build();
};