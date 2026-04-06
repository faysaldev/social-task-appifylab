import { baseApi } from "@/src/redux/baseApi/baseApi";

const postApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFeed: builder.query({
      query: ({ page = 1, limit = 20 }: { page?: number; limit?: number }) =>
        `/posts/feed?page=${page}&limit=${limit}`,
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: ["Feed"],
    }),

    getPostById: builder.query({
      query: (postId: string) => `/posts/${postId}`,
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: (_result, _error, postId) => [
        { type: "Post", id: postId },
      ],
    }),

    getUserPosts: builder.query({
      query: ({
        userId,
        page = 1,
        limit = 20,
      }: {
        userId: string;
        page?: number;
        limit?: number;
      }) => `/posts/user/${userId}?page=${page}&limit=${limit}`,
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: ["Post"],
    }),

    createPost: builder.mutation({
      query: (formData: FormData) => ({
        url: "/posts/",
        method: "POST",
        body: formData,
      }),
      transformResponse: (res: { data: unknown }) => res.data,
      invalidatesTags: ["Feed", "Post"],
    }),

    sharePost: builder.mutation({
      query: ({ postId, text }: { postId: string; text?: string }) => ({
        url: `/posts/${postId}/share`,
        method: "POST",
        body: text ? { text } : undefined,
      }),
      transformResponse: (res: { data: unknown }) => res.data,
      invalidatesTags: ["Feed", "Post"],
    }),

    toggleVisibility: builder.mutation({
      query: (postId: string) => ({
        url: `/posts/${postId}/visibility`,
        method: "PATCH",
      }),
      transformResponse: (res: { data: unknown }) => res.data,
      invalidatesTags: ["Feed", "Post"],
    }),

    deletePost: builder.mutation({
      query: (postId: string) => ({
        url: `/posts/${postId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Feed", "Post"],
    }),
  }),
});

export const {
  useGetFeedQuery,
  useGetPostByIdQuery,
  useGetUserPostsQuery,
  useCreatePostMutation,
  useSharePostMutation,
  useToggleVisibilityMutation,
  useDeletePostMutation,
} = postApi;
