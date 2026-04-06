import { baseApi } from "@/src/redux/baseApi/baseApi";

const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query({
      query: ({ page = 1, limit = 20 }: { page?: number; limit?: number }) =>
        `/notifications?page=${page}&limit=${limit}`,
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: ["Notification"],
    }),

    getUnreadCount: builder.query({
      query: () => "/notifications/unread-count",
      transformResponse: (res: { data: { unreadCount: number } }) =>
        res.data.unreadCount,
      providesTags: ["UnreadCount"],
    }),

    markAsRead: builder.mutation({
      query: (notificationId: string) => ({
        url: `/notifications/${notificationId}/read`,
        method: "PATCH",
      }),
      invalidatesTags: ["Notification", "UnreadCount"],
    }),

    markAllAsRead: builder.mutation({
      query: () => ({
        url: "/notifications/read-all",
        method: "PATCH",
      }),
      invalidatesTags: ["Notification", "UnreadCount"],
    }),

    deleteNotification: builder.mutation({
      query: (notificationId: string) => ({
        url: `/notifications/${notificationId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Notification", "UnreadCount"],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
} = notificationApi;
