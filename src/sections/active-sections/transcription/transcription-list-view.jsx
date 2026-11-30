import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import { memo, useCallback, useMemo } from 'react';

import { paths } from 'src/routes/paths';


import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { Scrollbar } from 'src/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom
} from 'src/components/table';

import { applySorting } from 'src/utils/table-utils';

// Import flexible table system
import { createFilterField } from 'src/components/generic-table/table-filter-fields';
import { FlexibleTableFiltersResult } from 'src/components/generic-table/table-filters-result';
import { FlexibleTableToolbar } from 'src/components/generic-table/table-toolbar';
import { StatusTabsFilterWrapper } from 'src/components/generic-table/tabs-filter-wrapper';
import { useDataTable } from 'src/hooks/use-data-table';

import { useMockedUser } from 'src/auth/hooks';
import { useGetAllTranscriptionQuery } from 'src/store/Reducer/transcription-api';
import TranscriptionLoadingSkeleton from './components/transcription-loading-skeleton';
import { TranscriptionTableRow } from './transcription-table-row';

// ----------------------------------------------------------------------

const WALLET_FILTER_FIELDS = [

  createFilterField.search({
    placeholder: 'Search...',
  }),
];

// Generate default filter values from field definitions
const DEFAULT_FILTERS = WALLET_FILTER_FIELDS.reduce((acc, field) => {
  acc[field.key] = field.defaultValue;
  return acc;
}, {});

// ----------------------------------------------------------------------

// Memoized Table Content Component
const TableContent = memo(({
  isLoading,
  isFetching,
  currentPage,
  itemsPerPage,
  onDeleteRow,
  table,
  sortedData
}) => (
  <TableBody>
    {!isLoading &&
      !isFetching &&
      sortedData.map((row, index) => (
        <TranscriptionTableRow
          key={row._id}
          row={row}
          serialNumber={currentPage * itemsPerPage + index + 1}
          onDeleteRow={() => onDeleteRow(row._id, row.name)}
        />
      ))}


    <TableNoData notFound={!isLoading && !isFetching && sortedData.length === 0} />

  </TableBody>
));

TableContent.displayName = 'TableContent';

// ----------------------------------------------------------------------

export function TranscriptionListView() {
  const {
    table,
    filters,
    currentPage,
    itemsPerPage,
    searchDisplayValue,
    dataList,
    totalRecords,
    meta,
    isLoading,
    isFetching,
    canReset,
    activeFilters,
    handleSearchChange,
    handleFilterChange,
    handlePageChange,
    handleRowsPerPageChange,
    handleRemoveFilter,
    handleResetFilters,
  } = useDataTable({
    queryHook: useGetAllTranscriptionQuery,
    defaultFilters: DEFAULT_FILTERS,
    filterFields: WALLET_FILTER_FIELDS,
    defaultRowsPerPage: 10,
    debounceMs: 500,
  });



  const { user } = useMockedUser();

  const TABLE_HEAD = [
    { id: 'sr', label: 'Sr#', width: 120 },
    (user?.permission === 0 && { id: 'doctor', label: 'Doctor', minWidth: 200 }),
    { id: "patient", label: "Patient" },
    { id: "transcription", label: "Transcription" },
    { id: "riskPatterns", label: "Risk Patterns", minWidth: 200 },
    { id: 'priority', label: "Priority", align: "center" },
    { id: "status", label: "Status", align: "center" },
    { id: "createdAt", label: "Created At", align: "center", minWidth: 120 },
    { id: "actions", label: "Actions", align: "center" },
  ].filter(Boolean);


  // Apply client-side sorting with memoization
  const sortedData = useMemo(() => applySorting(dataList, table.orderBy, table.order),
    [dataList, table.orderBy, table.order]
  );

  // Calculate status counts for tabs
  const getStatusCount = useCallback((status) => {
    const statusCounts = meta?.counts || {};
    if (status === 'all') {
      return Object.values(statusCounts).reduce((sum, count) => sum + count, 0);
    }
    return statusCounts[status] || 0;
  },
    [meta]
  );

  // Get status filter field for tabs
  const statusFilterField = useMemo(
    () => WALLET_FILTER_FIELDS.find((f) => f.type === 'status'),
    []
  );

  // Get toolbar filter fields (exclude status as it's in tabs)
  const toolbarFilterFields = useMemo(
    () => WALLET_FILTER_FIELDS.filter((f) => f.type !== 'status'),
    []
  );

  return (
    <>
      <Box sx={{ px: { xs: 2, md: 6 }, pb: 5, pt: 3, display: 'flex', flexDirection: 'column' }}>
        <CustomBreadcrumbs
          heading="Transcriptions List"
          links={[{
            name: 'Dashboard',
            href: user.permission === 0 ? paths.adminDashboard.root : paths.dashboard.root
          }, { name: 'Transcriptions List' }]}
          sx={{ mb: { xs: 3, md: 5 } }}
        />

        <Card>
          {/* Status Tabs Filter - Conditionally Rendered */}
          <StatusTabsFilterWrapper
            filterField={statusFilterField}
            value={filters.state.status}
            onChange={handleFilterChange}
            getCount={getStatusCount}
          />

          {/* Flexible Toolbar with Debounced Search */}
          <FlexibleTableToolbar
            filterFields={toolbarFilterFields}
            filterValues={{
              ...filters.state,
              search: searchDisplayValue,
            }}
            onFilterChange={handleFilterChange}
            onSearchChange={handleSearchChange}
          />

          {/* Active Filters Display */}
          {canReset && (
            <FlexibleTableFiltersResult
              activeFilters={activeFilters}
              totalResults={totalRecords}
              onResetFilters={handleResetFilters}
              onRemoveFilter={handleRemoveFilter}
              sx={{ p: 2.5, pt: 0 }}
            />
          )}

          <Box sx={{ position: 'relative' }}>


            <Scrollbar>
              <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
                <TableHeadCustom
                  order={table.order}
                  orderBy={table.orderBy}
                  headLabel={TABLE_HEAD}
                  rowCount={sortedData.length}
                  onSort={table.onSort}
                />

                {isFetching ?
                  <TranscriptionLoadingSkeleton isAdmin={user?.permission === 0} />
                  : <TableContent
                    isLoading={isLoading}
                    isFetching={isFetching}
                    sortedData={sortedData}
                    currentPage={currentPage}
                    itemsPerPage={itemsPerPage}
                    table={table}
                  />
                  }
              </Table>
            </Scrollbar>
          </Box>

          <TablePaginationCustom
            page={currentPage}
            dense={table.dense}
            count={totalRecords}
            rowsPerPage={itemsPerPage}
            onPageChange={handlePageChange}
            onChangeDense={table.onChangeDense}
            onRowsPerPageChange={handleRowsPerPageChange}
          />
        </Card>
      </Box>
    </>
  );
}