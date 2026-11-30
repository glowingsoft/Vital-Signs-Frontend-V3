import { createApi } from '@reduxjs/toolkit/query/react';
import { CONFIG } from 'src/config-global';
import { createCustomFetchBaseQuery } from '../baseQuery';

export const isSourceRequestFailure = (result, error) =>
  Boolean(error) ||
  result?.success === false ||
  (typeof result?.statusCode === 'number' && result.statusCode >= 400);

const invalidateSourcesOnSuccess = (result, error) => (isSourceRequestFailure(result, error) ? [] : ['source']);

export const sourceApi = createApi({
  reducerPath: 'source',
  baseQuery: createCustomFetchBaseQuery({ baseUrl: CONFIG.site.aiServerUrl }),
  tagTypes: ['source'],
  endpoints: (builder) => ({
    getAllSources: builder.query({
      query: ({ country, motor, status, topic, search, sort, order, pageno, limit } = {}) => {
        const params = new URLSearchParams();
        const setParam = (key, value) => {
          if (value === undefined || value === null || value === '' || value === 'all') return;
          params.set(key, String(value));
        };

        setParam('status', status);
        setParam('country', country);
        setParam('motor', motor);
        setParam('topic', topic);
        setParam('search', typeof search === 'string' ? search.trim() : search);
        setParam('sort', sort);
        setParam('order', sort ? order : undefined);
        // useDataTable pages are 0-based; the API expects pageno >= 1
        if (typeof pageno === 'number') setParam('pageno', pageno + 1);
        if (typeof limit === 'number') setParam('limit', Math.min(Math.max(limit, 1), 200));

        const query = params.toString();

        return {
          url: query ? `/ai/admin/medical-sources?${query}` : '/ai/admin/medical-sources',
          method: 'GET',
        };
      },
      transformResponse: (response) => {
        const sources = response?.sources || [];

        return {
          data: sources,
          meta: {
            total_length:
              response?.total ?? response?.total_count ?? response?.count ?? sources.length,
          },
        };
      },
      providesTags: ['source'],
    }),
    getSourceTopics: builder.query({
      query: () => ({
        url: '/ai/admin/medical-sources/topics',
        method: 'GET',
      }),
      transformResponse: (response) => {
        const topics = response?.topics || {};

        return Object.entries(topics).map(([value, label]) => ({
          value,
          label,
        }));
      },
      providesTags: ['source'],
    }),
    getSourceById: builder.query({
      query: (id) => ({
        url: `/ai/admin/medical-sources/${encodeURIComponent(id)}`,
        method: 'GET',
      }),
      transformResponse: (response) => {
        const source = Array.isArray(response) ? response[0] : response?.source || response;

        return source && typeof source === 'object' ? source : null;
      },
      providesTags: ['source'],
    }),
    createSource: builder.mutation({
      query: (data) => ({
        url: '/ai/admin/medical-sources',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: invalidateSourcesOnSuccess,
    }),
    updateSource: builder.mutation({
      query: ({ id, data }) => ({
        url: `/ai/admin/medical-sources/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: invalidateSourcesOnSuccess,
    }),
    approveSource: builder.mutation({
      query: ({ id, data }) => ({
        url: `/ai/admin/medical-sources/${encodeURIComponent(id)}/approve`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: invalidateSourcesOnSuccess,
    }),
    deactivateSource: builder.mutation({
      query: ({ id, data }) => ({
        url: `/ai/admin/medical-sources/${encodeURIComponent(id)}/deactivate`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: invalidateSourcesOnSuccess,
    }),
  }),
});

export const {
  useGetAllSourcesQuery,
  useGetSourceTopicsQuery,
  useGetSourceByIdQuery,
  useCreateSourceMutation,
  useUpdateSourceMutation,
  useApproveSourceMutation,
  useDeactivateSourceMutation,
} = sourceApi;
