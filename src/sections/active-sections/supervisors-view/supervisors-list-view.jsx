import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { memo, useCallback, useMemo } from 'react';

import { paths } from 'src/routes/paths';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { Scrollbar } from 'src/components/scrollbar';
import { TableHeadCustom, TableNoData, TablePaginationCustom } from 'src/components/table';

import { createFilterField } from 'src/components/generic-table/table-filter-fields';
import { FlexibleTableFiltersResult } from 'src/components/generic-table/table-filters-result';
import { FlexibleTableToolbar } from 'src/components/generic-table/table-toolbar';
import { StatusTabsFilterWrapper } from 'src/components/generic-table/tabs-filter-wrapper';
import { Iconify } from 'src/components/iconify';
import { useBoolean } from 'src/hooks/use-boolean';
import { useDataTable } from 'src/hooks/use-data-table';

import { useGetAllSupervisorsQuery } from 'src/store/Reducer/supervisor-api';
import SupervisorFormModal from './components/supervisor-form-modal';
import { SupervisorTableRow } from './supervisor-table-row';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'sr', label: 'Sr#', width: 80 },
  { id: 'name', label: 'Name' },
  { id: 'phone', label: 'Phone' },
  { id: 'region', label: 'Region' },
  { id: 'license_number', label: 'License No.' },
  { id: 'license_state', label: 'License State' },
  { id: 'doctors_count', label: 'Doctors', align: 'center' },
  { id: 'createdAt', label: 'Created' },
  { id: 'status', label: 'Status' },
  { id: 'actions', label: 'Actions', width: 100, align: 'center' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All', color: 'default' },
  { value: 'active', label: 'Active', color: 'success' },
  { value: 'inactive', label: 'Inactive', color: 'error' },
];

const FILTER_FIELDS = [
  createFilterField.status({
    options: STATUS_OPTIONS,
    showCounts: true,
  }),
  createFilterField.search({
    placeholder: 'Search Supervisors...',
  }),
];

const DEFAULT_FILTERS = FILTER_FIELDS.reduce((acc, field) => {
  acc[field.key] = field.defaultValue;
  return acc;
}, {});

// ----------------------------------------------------------------------

function SupervisorLoadingSkeleton() {
  return (
    <TableBody>
      {Array.from({ length: 10 }).map((_, rowIndex) => (
        // eslint-disable-next-line react/no-array-index-key
        <TableRow key={rowIndex}>
          {TABLE_HEAD.map((col) => (
            <TableCell key={col.id}>
              <Skeleton variant="text" height={20} />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableBody>
  );
}

const TableContent = memo(({ isLoading, isFetching, sortedData, currentPage, itemsPerPage }) => (
  <TableBody>
    {!isLoading &&
      sortedData.map((row, index) => (
        <SupervisorTableRow
          key={row._id}
          row={row}
          serialNumber={currentPage * itemsPerPage + index + 1}
        />
      ))}

    <TableNoData notFound={!isLoading && !isFetching && sortedData.length === 0} />
  </TableBody>
));

TableContent.displayName = 'TableContent';

// ----------------------------------------------------------------------

export function SupervisorsListView() {
  const createModal = useBoolean();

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
    queryHook: useGetAllSupervisorsQuery,
    defaultFilters: DEFAULT_FILTERS,
    filterFields: FILTER_FIELDS,
    defaultRowsPerPage: 10,
    debounceMs: 500,
  });

  const getStatusCount = useCallback(
    (status) => {
      if (status === 'all') {
        return meta?.total || 0;
      }
      return meta?.[status] || 0;
    },
    [meta]
  );

  const statusFilterField = useMemo(
    () => FILTER_FIELDS.find((field) => field.type === 'status'),
    []
  );

  const toolbarFilterFields = useMemo(    
    () => FILTER_FIELDS.filter((field) => field.type !== 'status'),
    []
  );

  return (
    <Box sx={{ px: { xs: 2, md: 6 }, pb: 5, pt: 3, display: 'flex', flexDirection: 'column' }}>
      <CustomBreadcrumbs
        heading="Supervisors List"
        links={[{ name: 'Dashboard', href: paths.adminDashboard.root }, { name: 'Supervisors List' }]}
        sx={{ mb: { xs: 3, md: 5 } }}
        action={
          <Button
            variant="contained"
            onClick={createModal.onTrue}
            startIcon={<Iconify icon="ic:round-add" />}
          >
            Add Supervisor
          </Button>
        }
      />

      <Card>
        <StatusTabsFilterWrapper
          filterField={statusFilterField}
          value={filters.state.status}
          onChange={handleFilterChange}
          getCount={getStatusCount}
        />

        <FlexibleTableToolbar
          filterFields={toolbarFilterFields}
          filterValues={{
            ...filters.state,
            search: searchDisplayValue,
          }}
          onFilterChange={handleFilterChange}
          onSearchChange={handleSearchChange}
        />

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
            <Table size="small" sx={{ minWidth: 960 }}>
              <TableHeadCustom headLabel={TABLE_HEAD} rowCount={dataList.length} />

              {isLoading ? (
                <SupervisorLoadingSkeleton />
              ) : (
                <TableContent
                  isLoading={isLoading}
                  isFetching={isFetching}
                  sortedData={dataList}
                  currentPage={currentPage}
                  itemsPerPage={itemsPerPage}
                />
              )}
            </Table>
          </Scrollbar>
        </Box>

        <TablePaginationCustom
          page={currentPage}
          dense
          count={totalRecords}
          rowsPerPage={itemsPerPage}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
        />
      </Card>

      <SupervisorFormModal open={createModal.value} onClose={createModal.onFalse} />
    </Box>
  );
}
