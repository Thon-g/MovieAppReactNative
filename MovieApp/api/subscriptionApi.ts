import { Subscription } from "@/models/Subscription";
import api from "./index";

export interface SubscriptionResponse {
  monthly: Subscription[];
  yearly: Subscription[];
}

export const subscriptionApi = {
  getAll: async (): Promise<SubscriptionResponse> => {
    try {
      // Gán type cho axios response
      const res = await api.get<SubscriptionResponse>("/subscriptions");

      // Bây giờ res.data đã có type SubscriptionResponse
      return res.data;
    } catch (error) {
      console.error("Error fetching subscriptions:", error);
      throw error;
    }
  },
};
