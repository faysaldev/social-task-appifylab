import { baseApi } from "@/src/redux/baseApi/baseApi";

const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyProfile: builder.query({
      query: () => "/users/profile",
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: ["User"],
    }),

    getUserById: builder.query({
      query: (userId: string) => `/users/${userId}`,
      transformResponse: (res: { data: unknown }) => res.data,
      providesTags: (_result, _error, userId) => [
        { type: "User", id: userId },
      ],
    }),

    getAllUsers: builder.query({
      query: () => "/users/all",
      transformResponse: (res: { data: unknown }) => res.data,
    }),

    searchUsers: builder.query({
      query: (q: string) => `/users/search?q=${encodeURIComponent(q)}`,
      transformResponse: (res: { data: unknown }) => res.data,
    }),

    updateProfile: builder.mutation({
      query: (data) => ({
        url: "/users/profile",
        method: "PATCH",
        body: data,
      }),
      transformResponse: (res: { data: unknown }) => res.data,
      invalidatesTags: ["User"],
    }),

    updateProfilePicture: builder.mutation({
      query: (formData: FormData) => ({
        url: "/users/profile-picture",
        method: "PATCH",
        body: formData,
      }),
      transformResponse: (res: { data: unknown }) => res.data,
      invalidatesTags: ["User"],
    }),

    updateCoverPicture: builder.mutation({
      query: (formData: FormData) => ({
        url: "/users/cover-picture",
        method: "PATCH",
        body: formData,
      }),
      transformResponse: (res: { data: unknown }) => res.data,
      invalidatesTags: ["User"],
    }),
  }),
});

export const {
  useGetMyProfileQuery,
  useGetUserByIdQuery,
  useGetAllUsersQuery,
  useSearchUsersQuery,
  useUpdateProfileMutation,
  useUpdateProfilePictureMutation,
  useUpdateCoverPictureMutation,
} = userApi;
