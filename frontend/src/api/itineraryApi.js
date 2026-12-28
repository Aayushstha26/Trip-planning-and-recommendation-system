import apiClient from "./apiClient";

export const itineraryApi = {
  getItinerary: async (groupId) => {
    const res = await apiClient.get(`/groups/${groupId}/itinerary`);
    return res.data;
  },

  generateItinerary: async (groupId, payload = {}) => {
    const res = await apiClient.post(
      `/groups/${groupId}/itinerary/generate`,
      payload,
      { timeout: 60000 },
    );
    return res.data;
  },

  updateItineraryItem: async (groupId, itemId, data) => {
    const res = await apiClient.patch(
      `/groups/${groupId}/itinerary/items/${itemId}`,
      data,
    );
    return res.data;
  },

  deleteItinerary: async (groupId) => {
    await apiClient.delete(`/groups/${groupId}/itinerary`);
  },
};

export default itineraryApi;
