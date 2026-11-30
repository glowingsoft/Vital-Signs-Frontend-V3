import { createApi } from '@reduxjs/toolkit/query/react';
import { createCustomFetchBaseQuery } from '../baseQuery';

// HTTP 409 (and similar) may arrive as a real error or as a 2xx body with success: false.
const isSupervisorFailure = (result, error) =>
    Boolean(error) ||
    result?.success === false ||
    (typeof result?.statusCode === 'number' && result.statusCode >= 400);

export const supervisorApi = createApi({
    reducerPath: 'supervisor',
    baseQuery: createCustomFetchBaseQuery(),
    tagTypes: ['supervisor'],
    endpoints: (builder) => ({
        getAllSupervisors: builder.query({
            query: ({ pageno, limit, search, status, region }) => {
                let url = `/admin/supervisors?page=${pageno + 1}`;

                if (limit) url += `&limit=${limit}`;

                if (search) url += `&search=${search}`;

                if (status) url += `&status=${status}`;

                if (region) url += `&region=${region}`;

                return {
                    url,
                    method: 'GET',
                };
            },
            // Normalise to the { data, meta: { total_length } } shape that useDataTable expects
            transformResponse: (response) => {
                const items = response?.data?.items || [];
                const meta = response?.data?.meta || {};
                // Counts moved from data.counts into data.meta.counts
                const counts = meta?.counts || response?.data?.counts || {};

                return {
                    data: items,
                    meta: {
                        ...meta,
                        ...counts,
                        total_length: meta.totalRecords ?? counts.total ?? 0,
                    },
                };
            },
            providesTags: ['supervisor'],
        }),
        getSupervisorById: builder.query({
            query: ({ id }) => ({
                url: `/admin/supervisor/${id}`,
                method: 'GET',
            }),
            transformResponse: (response) => response?.data,
            providesTags: ['supervisor'],
        }),
        createSupervisor: builder.mutation({
            query: (data) => ({
                url: '/admin/supervisor',
                method: 'POST',
                body: data,
            }),
            // A 2xx body can still be a business error (success: false). Don't refetch then,
            // or the edit dialog unmounts with the table.
            invalidatesTags: (result, error) => (isSupervisorFailure(result, error) ? [] : ['supervisor']),
        }),
        updateSupervisor: builder.mutation({
            query: ({ id, data }) => ({
                url: `/admin/supervisor/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: (result, error) => (isSupervisorFailure(result, error) ? [] : ['supervisor']),
        }),
        assignDoctorsToSupervisor: builder.mutation({
            query: ({ id, data }) => ({
                url: `/admin/supervisor/${id}/doctors`,
                method: 'POST',
                body: data,
            }),
            invalidatesTags: (result, error) => (isSupervisorFailure(result, error) ? [] : ['supervisor']),
        }),
        removeDoctorFromSupervisor: builder.mutation({
            query: ({ id, doctorId }) => ({
                url: `/admin/supervisor/${id}/doctors/${doctorId}`,
                method: 'DELETE',
            }),
            invalidatesTags: (result, error) => (isSupervisorFailure(result, error) ? [] : ['supervisor']),
        }),
    }),
});

export const {
    useGetAllSupervisorsQuery,
    useGetSupervisorByIdQuery,
    useCreateSupervisorMutation,
    useUpdateSupervisorMutation,
    useAssignDoctorsToSupervisorMutation,
    useRemoveDoctorFromSupervisorMutation,
} = supervisorApi;
