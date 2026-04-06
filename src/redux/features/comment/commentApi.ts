import { baseApi } from "@/src/redux/baseApi/baseApi";

const commentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPostComments: builder.query({
      query: ({
        postId,
        page = 1,
        limit = 20,
      }: {
        postId: string;
        page?: number;
        limit?: number;
      }) => `/comments/post/${postId}?page=${page}&limit=${limit}`,
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: (_result, _error, { postId }) => [
        { type: "Comment", id: postId },
      ],
    }),

    getCommentReplies: builder.query({
      query: ({
        commentId,
        page = 1,
        limit = 20,
      }: {
        commentId: string;
        page?: number;
        limit?: number;
      }) => `/comments/${commentId}/replies?page=${page}&limit=${limit}`,
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: ["Comment"],
    }),

    addComment: builder.mutation({
      query: ({ postId, text }: { postId: string; text: string }) => ({
        url: `/comments/post/${postId}`,
        method: "POST",
        body: { text },
      }),
      transformResponse: (res: { data: unknown }) => res.data,
      invalidatesTags: (_result, _error, { postId }) => [
        { type: "Comment", id: postId },
        "Feed",
        "Post",
      ],
    }),

    addReply: builder.mutation({
      query: ({
        postId,
        commentId,
        text,
      }: {
        postId: string;
        commentId: string;
        text: string;
      }) => ({
        url: `/comments/post/${postId}/reply/${commentId}`,
        method: "POST",
        body: { text },
      }),
      transformResponse: (res: { data: unknown }) => res.data,
      invalidatesTags: ["Comment"],
    }),

    deleteComment: builder.mutation({
      query: (commentId: string) => ({
        url: `/comments/${commentId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Comment", "Feed", "Post"],
    }),
  }),
});

export const {
  useGetPostCommentsQuery,
  useGetCommentRepliesQuery,
  useAddCommentMutation,
  useAddReplyMutation,
  useDeleteCommentMutation,
} = commentApi;
