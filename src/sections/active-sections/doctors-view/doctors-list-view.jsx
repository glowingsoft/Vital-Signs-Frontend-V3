import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import { memo, useCallback, useMemo, useState } from 'react';

import { paths } from 'src/routes/paths';

import { DOCTOR_STATUS_OPTIONS } from 'src/_mock';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { Scrollbar } from 'src/components/scrollbar';
import {
  TableEmptyRows,
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
} from 'src/components/table';

import { useDeleteWalletMutation } from 'src/store/Reducer/wallets-api';
import { applySorting } from 'src/utils/table-utils';

// Import flexible table system
import { createFilterField } from 'src/components/generic-table/table-filter-fields';
import { FlexibleTableFiltersResult } from 'src/components/generic-table/table-filters-result';
import { FlexibleTableToolbar } from 'src/components/generic-table/table-toolbar';
import { StatusTabsFilterWrapper } from 'src/components/generic-table/tabs-filter-wrapper';
import { useDataTable } from 'src/hooks/use-data-table';
import { useDeleteConfirmation } from 'src/hooks/use-delete-confirmation';

import { Iconify } from 'src/components/iconify';
import { useBoolean } from 'src/hooks/use-boolean';
import { useGetAlldoctorQuery } from 'src/store/Reducer/doctor-api';
import { DUMMYDATA } from '../doctor-detail-view/mocks/mock-data';
import QuickAddEditDoctorModal from './components/quick-add-edit-doctor-modal';
import { DoctorTableRow } from './doctor-table-row';
import DoctorLoadingSkeleton from './components/doctor-loading-skeleton';

// ----------------------------------------------------------------------

export const STATUS_OPTIONS = [
  { value: 'all', label: 'All', color: 'default' },
  ...DOCTOR_STATUS_OPTIONS.map((option) => ({
    ...option,
    color:
      (option.value === 'active' && 'success') ||
      (option.value === 'inactive' && 'error') ||
      (option.value === 'blocked' && 'error') ||
      'default',
  })),
];


const TABLE_HEAD = [
  { id: 'sr', label: 'Sr#', width: 80 },
  { id: 'name', label: 'Name' },
  { id: "speciality", label: "Speciality" },
  { id: "noOfExperiences", label: "No. of Experiences", minWidth: 200, align: 'center' },
  { id: "phoneNo", label: "Phone" },
  // { id: "country", label: "Country" },
  { id: "gender", label: "Gender" },
  { id: "appointments", label: "Appointments" },
  { id: "rating", label: "Rating" },
  { id: 'status', label: 'Status' },
  { id: 'actions', label: 'Actions', width: 100, align: 'center' },
];

const WALLET_FILTER_FIELDS = [
  createFilterField.status({
    options: STATUS_OPTIONS,
    showCounts: true,
  }),

  createFilterField.search({
    placeholder: 'Search Doctors...',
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
  sortedData,
  currentPage,
  itemsPerPage,
  onDeleteRow,
  table,
}) => (
  <TableBody>
    {!isLoading &&
      !isFetching &&
      sortedData.map((row, index) => (
        // DUMMYDATA.map((row, index) => (
        <DoctorTableRow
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

export function DoctorsListView() {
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
    queryHook: useGetAlldoctorQuery,
    defaultFilters: DEFAULT_FILTERS,
    filterFields: WALLET_FILTER_FIELDS,
    defaultRowsPerPage: 10,
    debounceMs: 500,
  });

  const {
    confirm,
    itemToDelete,
    isDeleting,
    handleDeleteRow,
    handleConfirmDelete,
    handleCancelDelete,
  } = useDeleteConfirmation(useDeleteWalletMutation, {
    successMessage: 'Doctor deleted successfully!',
    errorMessage: 'Failed to delete wallet',
  });

  const open = useBoolean();

  const [currentUser, setCurrentUser] = useState(null);

  // Apply client-side sorting with memoization
  const sortedData = useMemo(() => applySorting(dataList, table.orderBy, table.order),
    [dataList, table.orderBy, table.order]
  );

  // Calculate status counts for tabs
  const getStatusCount = useCallback((status) => {
    // const statusCounts = meta?.counts || {};
    const statusCounts = meta || {};
    if (status === 'all') {
      return statusCounts.total || 0;
      // return Object.values(statusCounts).reduce((sum, count) => sum + count, 0);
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
          heading="Doctors List"
          links={[{ name: 'Dashboard', href: paths.adminDashboard.root }, { name: 'Doctors List' }]}
          sx={{ mb: { xs: 3, md: 5 } }}
          action={
            <Button variant="contained" onClick={open.onTrue} startIcon={
              <Iconify icon="ic:round-add" />}>Add Doctor</Button>
          }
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
                  <DoctorLoadingSkeleton />
                  : <TableContent
                    isLoading={isLoading}
                    isFetching={isFetching}
                    sortedData={sortedData}
                    currentPage={currentPage}
                    itemsPerPage={itemsPerPage}
                    onDeleteRow={handleDeleteRow}
                    table={table}
                  />}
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

      <QuickAddEditDoctorModal
        open={open.value}
        onclose={open.onFalse}
        currentUser={currentUser}
      />

      <ConfirmDialog
        open={confirm.value}
        onClose={handleCancelDelete}
        title="Delete Doctor"
        content={
          <>
            Are you sure you want to delete Doctor <strong>{itemToDelete?.name}</strong>? This
            action cannot be undone.
          </>
        }
        action={
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            startIcon={isDeleting && <CircularProgress size={20} color="inherit" />}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        }
      />
    </>
  );
}