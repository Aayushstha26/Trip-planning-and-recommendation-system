import apiClient from "./apiClient";

export const voteApi = {
  getVotes: async (groupId) => {
    const res = await apiClient.get(`/groups/${groupId}/votes`);
    return res.data;
  },

  castVote: async (groupId, destinationId) => {
    const res = await apiClient.put(`/groups/${groupId}/votes/me`, {
      destinationId,
    });
    return res.data;
  },

  withdrawVote: async (groupId) => {
    await apiClient.delete(`/groups/${groupId}/votes/me`);
  },
};

export default voteApi;
