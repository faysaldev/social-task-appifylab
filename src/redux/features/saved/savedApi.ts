import { baseApi } from "@/src/redux/baseApi/baseApi";

const savedApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSavedPosts: builder.query({
      query: ({ page = 1, limit = 20 }: { page?: number; limit?: number }) =>
        `/saved?page=${page}&limit=${limit}`,
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: ["SavedPost"],
    }),

    toggleSavePost: builder.mutation({
      query: (postId: string) => ({
        url: `/saved/${postId}`,
        method: "POST",
      }),
      transformResponse: (res: { data: unknown }) => res.data,
      invalidatesTags: ["SavedPost", "Feed", "Post"],
    }),
  }),
});

export const { useGetSavedPostsQuery, useToggleSavePostMutation } = savedApi;
