import { baseApi } from "@/src/redux/baseApi/baseApi";

const storyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getStoriesFeed: builder.query({
      query: () => "/stories/feed",
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: ["Story"],
    }),

    getMyStories: builder.query({
      query: () => "/stories/me",
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: ["Story"],
    }),

    getStoryViewers: builder.query({
      query: (storyId: string) => `/stories/${storyId}/viewers`,
      transformResponse: (res: { data: unknown }) => res.data,
    }),

    createStory: builder.mutation({
      query: (formData: FormData) => ({
        url: "/stories/",
        method: "POST",
        body: formData,
      }),
      transformResponse: (res: { data: unknown }) => res.data,
      invalidatesTags: ["Story"],
    }),

    viewStory: builder.mutation({
      query: (storyId: string) => ({
        url: `/stories/${storyId}/view`,
        method: "POST",
      }),
      invalidatesTags: ["Story"],
    }),

    deleteStory: builder.mutation({
      query: (storyId: string) => ({
        url: `/stories/${storyId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Story"],
    }),
  }),
});

export const {
  useGetStoriesFeedQuery,
  useGetMyStoriesQuery,
  useGetStoryViewersQuery,
  useCreateStoryMutation,
  useViewStoryMutation,
  useDeleteStoryMutation,
} = storyApi;
