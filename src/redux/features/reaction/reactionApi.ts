import { baseApi } from "@/src/redux/baseApi/baseApi";

const reactionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    toggleReaction: builder.mutation({
      query: (data: {
        targetType: "post" | "comment";
        targetId: string;
        type: "thumbs_up" | "love" | "care" | "haha" | "angry";
      }) => ({
        url: "/reactions/",
        method: "POST",
        body: data,
      }),
      transformResponse: (res: { data: unknown }) => res.data,
      invalidatesTags: ["Feed", "Post", "Comment", "Reaction"],
    }),

    getReactions: builder.query({
      query: ({
        targetType,
        targetId,
        page = 1,
        limit = 20,
      }: {
        targetType: "post" | "comment";
        targetId: string;
        page?: number;
        limit?: number;
      }) =>
        `/reactions/${targetType}/${targetId}?page=${page}&limit=${limit || 100}`,
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: ["Reaction"],
    }),
  }),
});

export const { useToggleReactionMutation, useGetReactionsQuery } = reactionApi;
