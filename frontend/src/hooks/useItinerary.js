import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import itineraryApi from "@/api/itineraryApi";
import { GROUP_KEYS } from "./useGroup";

export const ITINERARY_KEYS = {
  all: ["itinerary"],
  group: (groupId) => [...ITINERARY_KEYS.all, groupId],
};

export const useGroupItinerary = (groupId, options = {}) => {
  const { enabled = true, ...queryOptions } = options;

  return useQuery({
    queryKey: ITINERARY_KEYS.group(groupId),
    queryFn: () => itineraryApi.getItinerary(groupId),
    enabled: Boolean(groupId) && enabled,
    retry: false,
    ...queryOptions,
  });
};

export const useGenerateItinerary = (options = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...mutationOptions } = options;

  return useMutation({
    mutationFn: ({ groupId, data }) =>
      itineraryApi.generateItinerary(groupId, data),
    ...mutationOptions,
    onSuccess: (data, variables, context) => {
      if (variables?.groupId) {
        queryClient.setQueryData(
          ITINERARY_KEYS.group(variables.groupId),
          data,
        );
        queryClient.invalidateQueries({
          queryKey: GROUP_KEYS.detail(variables.groupId),
        });
      }
      if (onSuccess) onSuccess(data, variables, context);
    },
  });
};

export const useUpdateItineraryItem = (options = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...mutationOptions } = options;

  return useMutation({
    mutationFn: ({ groupId, itemId, data }) =>
      itineraryApi.updateItineraryItem(groupId, itemId, data),
    ...mutationOptions,
    onSuccess: (data, variables, context) => {
      if (variables?.groupId) {
        queryClient.setQueryData(
          ITINERARY_KEYS.group(variables.groupId),
          data,
        );
      }
      if (onSuccess) onSuccess(data, variables, context);
    },
  });
};

export const useDeleteItinerary = (options = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...mutationOptions } = options;

  return useMutation({
    mutationFn: (groupId) => itineraryApi.deleteItinerary(groupId),
    ...mutationOptions,
    onSuccess: (data, groupId, context) => {
      if (groupId) {
        queryClient.setQueryData(ITINERARY_KEYS.group(groupId), null);
      }
      if (onSuccess) onSuccess(data, groupId, context);
    },
  });
};
