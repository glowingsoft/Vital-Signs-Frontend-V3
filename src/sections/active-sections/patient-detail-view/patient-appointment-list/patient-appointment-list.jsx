import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import LinearProgress from '@mui/material/LinearProgress';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import { memo, useCallback, useMemo } from 'react';


import { APPOINTMENT_STATUS_OPTIONS } from 'src/_mock';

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

import { useGetAllAppointmentQuery } from 'src/store/Reducer/appointment-api';
import { PatientAppointmentTableRow } from './patient-appointment-table-row';
import { useMockedUser } from 'src/auth/hooks';
import AppointmentLoadingSkeleton from '../components/appointment-loading-skeleton';

// ----------------------------------------------------------------------

export const STATUS_OPTIONS = [
    { value: 'all', label: 'All', color: 'default' },
    ...APPOINTMENT_STATUS_OPTIONS.map((option) => ({
        ...option,
        color:
            (option.value === 'pending' && 'warning') ||
            (option.value === 'ongoing' && 'success') ||
            (option.value === 'confirmed' && 'success') ||
            (option.value === 'cancelled' && 'error') ||
            (option.value === 'completed' && 'primary') ||
            'default',
    })),
];


const WALLET_FILTER_FIELDS = [
    createFilterField.status({
        options: STATUS_OPTIONS,
        showCounts: true,
    }),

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
                <PatientAppointmentTableRow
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

export function PatientAppointmentListView({ user }) {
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
        queryHook: useGetAllAppointmentQuery,
        defaultFilters: DEFAULT_FILTERS,
        filterFields: WALLET_FILTER_FIELDS,
        defaultRowsPerPage: 10,
        debounceMs: 500,
        patience: user?._id
    });


    const { user: userMocked } = useMockedUser();

    // Apply client-side sorting with memoization
    const sortedData = useMemo(() => applySorting(dataList, table.orderBy, table.order),
        [dataList, table.orderBy, table.order]
    );

    // Calculate status counts for tabs
    const getStatusCount = useCallback((status) => {
        // const statusCounts = meta?.counts || {};
        const statusCounts = meta || {};
        if (status === 'all') {
            return statusCounts?.total || 0;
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

    const TABLE_HEAD = [
        { id: 'sr', label: 'Sr#', width: 80 },
        ...userMocked?.permission === 0 ? [
            { id: 'doctor', label: 'Doctor' },
            { id: "speciality", label: "Speciality" },
            { id: "noOfExperiences", label: "No. of Experiences", minWidth: 200, align: 'center' },
            { id: "rating", label: "Rating" },
        ] :
            [
                { id: 'patient', label: 'Patient' },
            ],
        { id: 'date', label: 'Date', minWidth: 150, align: 'center' },
        { id: "startTime", label: "Start Time", minWidth: 150, align: 'center' },
        { id: "endTime", label: "End Time", minWidth: 150, align: 'center' },
        { id: 'duration', label: "Duration", minWidth: 150, align: 'center' },
        { id: 'status', label: 'Status' },
        { id: 'actions', label: 'Actions', width: 100, align: 'center' },
    ];



    return (
        <>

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
                                <AppointmentLoadingSkeleton isAdmin={userMocked?.permission === 0} />
                                : <TableContent
                                    isLoading={isLoading}
                                    isFetching={isFetching}
                                    sortedData={sortedData}
                                    currentPage={currentPage}
                                    itemsPerPage={itemsPerPage}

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

        </>
    );
}