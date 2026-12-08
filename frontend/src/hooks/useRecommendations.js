import { useQuery } from "@tanstack/react-query";
import recommendationApi from "@/api/recommendationApi";

export const RECOMMENDATION_KEYS = {
    all: ["recommendations"],
    group: (groupId) => [...RECOMMENDATION_KEYS.all, groupId],
    byGroup: (groupId, params = {}) => [...RECOMMENDATION_KEYS.all, groupId, params]
}

export const useGroupRecommendations = (groupId, params = {}, options = {}) => {
    const { enabled = true, ...queryOptions } = options;
    return useQuery({
        queryKey: RECOMMENDATION_KEYS.byGroup(groupId, params),
        queryFn: () => recommendationApi.getGroupRecommendations(groupId, params),
        enabled: Boolean(groupId) && enabled,
        retry: false, 
        ...queryOptions,
    });
}

export default useGroupRecommendations