// composables/useSignalR.ts
import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";

export const connection = new HubConnectionBuilder()
  .withUrl("https://nummerplade-gruppegul-c9b3dzhzcgbkefak.swedencentral-01.azurewebsites.net/hubs/notificationHub", {
    accessTokenFactory: () => localStorage.getItem("token") ?? "",
  })
  .withAutomaticReconnect()
  .configureLogging(LogLevel.Information)
  .build();