import { baseApi } from "@/src/redux/baseApi/baseApi";

const friendApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFriends: builder.query({
      query: ({ page = 1, limit = 20 }: { page?: number; limit?: number }) =>
        `/friends?page=${page}&limit=${limit}`,
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: ["Friend"],
    }),

    getPendingRequests: builder.query({
      query: ({ page = 1, limit = 20 }: { page?: number; limit?: number }) =>
        `/friends/pending?page=${page}&limit=${limit}`,
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: ["Friend"],
    }),

    getSentRequests: builder.query({
      query: ({ page = 1, limit = 20 }: { page?: number; limit?: number }) =>
        `/friends/sent?page=${page}&limit=${limit}`,
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: ["Friend"],
    }),

    getFriendshipStatus: builder.query({
      query: (userId: string) => `/friends/status/${userId}`,
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: (_result, _error, userId) => [
        { type: "FriendStatus", id: userId },
      ],
    }),

    sendFriendRequest: builder.mutation({
      query: (userId: string) => ({
        url: `/friends/request/${userId}`,
        method: "POST",
      }),
      transformResponse: (res: { data: unknown }) => res.data,
      invalidatesTags: ["Friend", "FriendStatus"],
    }),

    acceptFriendRequest: builder.mutation({
      query: (requestId: string) => ({
        url: `/friends/accept/${requestId}`,
        method: "PATCH",
      }),
      transformResponse: (res: { data: unknown }) => res.data,
      invalidatesTags: ["Friend", "FriendStatus"],
    }),

    rejectFriendRequest: builder.mutation({
      query: (requestId: string) => ({
        url: `/friends/reject/${requestId}`,
        method: "PATCH",
      }),
      transformResponse: (res: { data: unknown }) => res.data,
      invalidatesTags: ["Friend", "FriendStatus"],
    }),

    unfriend: builder.mutation({
      query: (friendshipId: string) => ({
        url: `/friends/${friendshipId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Friend", "FriendStatus"],
    }),
  }),
});

export const {
  useGetFriendsQuery,
  useGetPendingRequestsQuery,
  useGetSentRequestsQuery,
  useGetFriendshipStatusQuery,
  useSendFriendRequestMutation,
  useAcceptFriendRequestMutation,
  useRejectFriendRequestMutation,
  useUnfriendMutation,
} = friendApi;
