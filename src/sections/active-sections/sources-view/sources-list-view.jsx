import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { memo, useCallback, useMemo, useState } from 'react';

import { paths } from 'src/routes/paths';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { Scrollbar } from 'src/components/scrollbar';
import { TableHeadCustom, TableNoData, TablePaginationCustom } from 'src/components/table';

import { createFilterField } from 'src/components/generic-table/table-filter-fields';
import { FlexibleTableFiltersResult } from 'src/components/generic-table/table-filters-result';
import { FlexibleTableToolbar } from 'src/components/generic-table/table-toolbar';
import { Iconify } from 'src/components/iconify';
import { useBoolean } from 'src/hooks/use-boolean';
import { useDataTable } from 'src/hooks/use-data-table';
import { useGetAllSourcesQuery, useGetSourceTopicsQuery } from 'src/store/Reducer/source-api';

import SourceFormModal from './components/source-form-modal';
import SourceTopicsModal from './components/source-topics-modal';
import { SOURCE_MOTOR_OPTIONS, SOURCE_STATUS_OPTIONS, withAllOption } from './source-options';
import { SourceTableRow } from './source-table-row';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'sr', label: 'Sr#', width: 70, sortable: false },
  { id: 'title', label: 'Title' },
  { id: 'organisation', label: 'Organisation' },
  { id: 'year', label: 'Year', width: 80 },
  { id: 'topics', label: 'Topics', sortable: false },
  { id: 'motors', label: 'Motors', sortable: false },
  { id: 'evidence_level', label: 'Evidence', sortable: false },
  { id: 'status', label: 'Status' },
  { id: 'link', label: 'Link', width: 80, sortable: false },
  { id: 'actions', label: 'Actions', width: 180, align: 'center', sortable: false },
];

const TOPIC_FILTER_WIDTH = 280;
const TOPIC_MENU_HEIGHT = 240;

const BASE_FILTER_FIELDS = [
  createFilterField.search({
    placeholder: 'Search title, organisation, authors, DOI, topics...',
  }),
  createFilterField.select({
    key: 'motor',
    label: 'Motor',
    options: withAllOption(SOURCE_MOTOR_OPTIONS),
  }),
  createFilterField.select({
    key: 'status',
    label: 'Status',
    options: withAllOption(SOURCE_STATUS_OPTIONS),
  }),
];

const DEFAULT_FILTERS = {
  ...BASE_FILTER_FIELDS.reduce((acc, field) => {
    acc[field.key] = field.defaultValue;
    return acc;
  }, {}),
  topic: 'all',
};

// ----------------------------------------------------------------------

function SourceLoadingSkeleton() {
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

const TableContent = memo(({ rows, currentPage, itemsPerPage }) => (
  <TableBody>
    {rows.map((row, index) => (
      <SourceTableRow
        key={row.id}
        row={row}
        serialNumber={currentPage * itemsPerPage + index + 1}
      />
    ))}

    <TableNoData notFound={rows.length === 0} />
  </TableBody>
));

TableContent.displayName = 'TableContent';

// ----------------------------------------------------------------------

export function SourcesListView() {
  const topicsModal = useBoolean();
  const addModal = useBoolean();
  const { data: topics = [], isLoading: topicsLoading, isFetching: topicsFetching } =
    useGetSourceTopicsQuery();

  const filterFields = useMemo(
    () => [
      ...BASE_FILTER_FIELDS,
      createFilterField.select({
        key: 'topic',
        label: 'Topic',
        options: withAllOption(topics),
        width: TOPIC_FILTER_WIDTH,
        menuWidth: TOPIC_FILTER_WIDTH,
        menuMaxHeight: TOPIC_MENU_HEIGHT,
      }),
    ],
    [topics]
  );

  // Server-side sorting: empty orderBy lets the API use its default (created_at)
  const [orderBy, setOrderBy] = useState('');
  const [order, setOrder] = useState('asc');

  const addSortParams = useCallback(
    (params) => (orderBy ? { ...params, sort: orderBy, order } : params),
    [orderBy, order]
  );

  const {
    currentPage,
    itemsPerPage,
    searchDisplayValue,
    dataList,
    totalRecords,
    isLoading,
    isFetching,
    canReset,
    activeFilters,
    filters,
    handleSearchChange,
    handleFilterChange,
    handlePageChange,
    handleRowsPerPageChange,
    handleResetPage,
    handleRemoveFilter,
    handleResetFilters,
  } = useDataTable({
    queryHook: useGetAllSourcesQuery,
    defaultFilters: DEFAULT_FILTERS,
    filterFields,
    defaultRowsPerPage: 10,
    debounceMs: 300,
    transformFilters: addSortParams,
  });

  const handleSort = useCallback(
    (columnId) => {
      const isAsc = orderBy === columnId && order === 'asc';
      setOrder(isAsc ? 'desc' : 'asc');
      setOrderBy(columnId);
      handleResetPage();
    },
    [orderBy, order, handleResetPage]
  );

  return (
    <Box sx={{ px: { xs: 2, md: 6 }, pb: 5, pt: 3, display: 'flex', flexDirection: 'column' }}>
      <CustomBreadcrumbs
        heading="Sources List"
        links={[{ name: 'Dashboard', href: paths.adminDashboard.root }, { name: 'Sources List' }]}
        sx={{ mb: { xs: 3, md: 5 } }}
        action={
          <Stack direction="row" spacing={1.5}>
            <Button
              variant="contained"
              onClick={topicsModal.onTrue}
              startIcon={<Iconify icon="solar:list-bold" />}
            >
              Topics
            </Button>

            <Button
              variant="contained"
              onClick={addModal.onTrue}
              startIcon={<Iconify icon="ic:round-add" />}
            >
              Add Source
            </Button>
          </Stack>
        }
      />

      <Card>
        <FlexibleTableToolbar
          filterFields={filterFields}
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
            <Table size="small" sx={{ minWidth: 1280 }}>
              <TableHeadCustom
                headLabel={TABLE_HEAD}
                rowCount={dataList.length}
                order={order}
                orderBy={orderBy}
                onSort={handleSort}
              />

              {isFetching || isLoading ? (
                <SourceLoadingSkeleton />
              ) : (
                <TableContent
                  rows={dataList}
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

      <SourceTopicsModal
        open={topicsModal.value}
        onClose={topicsModal.onFalse}
        topics={topics}
        loading={topicsLoading || topicsFetching}
      />

      <SourceFormModal
        open={addModal.value}
        onClose={addModal.onFalse}
        topics={topics}
        topicsLoading={topicsLoading || topicsFetching}
      />
    </Box>
  );
}
