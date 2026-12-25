import apiClient from "./apiClient";

const recommendationApi = {

    getGroupRecommendations: async (groupId, params = {limit: 3, lambda: 0.75}) => {
        const res = await apiClient.get(`/recommendations/${groupId}`, { params });
        return res.data;
    }
}

export default recommendationApi;