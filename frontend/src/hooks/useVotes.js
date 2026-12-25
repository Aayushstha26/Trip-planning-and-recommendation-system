import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import voteApi from "@/api/voteApi";
import { GROUP_KEYS } from "./useGroup";

export const VOTE_KEYS = {
  all: ["votes"],
  group: (groupId) => [...VOTE_KEYS.all, groupId],
};

export const useGroupVotes = (groupId, options = {}) => {
  const { enabled = true, ...queryOptions } = options;

  return useQuery({
    queryKey: VOTE_KEYS.group(groupId),
    queryFn: () => voteApi.getVotes(groupId),
    enabled: Boolean(groupId) && enabled,
    refetchInterval: 10000,
    retry: false,
    ...queryOptions,
  });
};

export const useCastVote = (options = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...mutationOptions } = options;

  return useMutation({
    mutationFn: ({ groupId, destinationId }) =>
      voteApi.castVote(groupId, destinationId),
    ...mutationOptions,
    onSuccess: async (data, variables, context) => {
      if (variables?.groupId) {
        await queryClient.invalidateQueries({
          queryKey: VOTE_KEYS.group(variables.groupId),
        });
        queryClient.invalidateQueries({
          queryKey: GROUP_KEYS.detail(variables.groupId),
        });
      }
      if (onSuccess) onSuccess(data, variables, context);
    },
  });
};

export const useWithdrawVote = (options = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...mutationOptions } = options;

  return useMutation({
    mutationFn: (groupId) => voteApi.withdrawVote(groupId),
    ...mutationOptions,
    onSuccess: async (data, groupId, context) => {
      if (groupId) {
        await queryClient.invalidateQueries({
          queryKey: VOTE_KEYS.group(groupId),
        });
        queryClient.invalidateQueries({
          queryKey: GROUP_KEYS.detail(groupId),
        });
      }
      if (onSuccess) onSuccess(data, groupId, context);
    },
  });
};
