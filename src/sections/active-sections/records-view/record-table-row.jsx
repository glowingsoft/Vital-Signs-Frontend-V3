import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import PropTypes from 'prop-types';
import { memo } from 'react';

import { Avatar, Box, Link, Stack } from '@mui/material';
import { useMockedUser } from 'src/auth/hooks';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { Label } from 'src/components/label';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
import { fDateTime } from 'src/utils/format-time';

export const RecordTableRow = memo(({ row, serialNumber }) => {

    const router = useRouter();

    const { user } = useMockedUser();

    const actions = [
        {
            key: 'details',
            icon: 'mdi:eye',
            tooltip: 'Details',
            onClick: () => router.push(user.permission === 0 ? paths.adminDashboard.records.detail(row?.user?._id, { state: { user: row?.user } }) : paths.dashboard.records.detail(row?.user?._id), { state: { user: row?.user }}),
        }
    ];

    return (
        <>
            <TableRow hover tabIndex={-1} >
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{serialNumber}</TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Stack spacing={2} direction="row" alignItems="center">
                        <Avatar alt={row.user.name} src={row.user.image} />

                        <Stack sx={{ typography: 'body2', flex: '1', alignItems: 'flex-start' }}>

                            <Link color="inherit"
                            //  sx={{ cursor: "pointer" }}
                            // onClick={() => user.permission === 0 ? router.push(paths.adminDashboard.patients.detail(row._id), {
                            //     state: { patient: row.user }
                            // }) : router.push(paths.dashboard.patients.detail(row._id), {
                            //     state: { patient: row.user }
                            // })}
                            >{row.user.name} </Link>

                            <Box component="span" sx={{ color: 'text.disabled' }}>
                                {row.user.email}
                            </Box>
                        </Stack>
                    </Stack>
                </TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {row?.user?.phone}
                </TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap', textTransform: 'capitalize' }}>
                    {row?.user?.gender}
                </TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {fDateTime(row.recorded_at)}
                </TableCell>


                <TableCell>
                    <Label
                        color={
                            (row?.user?.status === 'active' && 'success') ||
                            (row?.user?.status === 'inactive' && 'error') ||
                            'default'
                        }
                    >
                        {row?.user?.status}
                    </Label>
                </TableCell>

                <TableCell >
                    <GenericTableRowActions actions={actions} />
                </TableCell>
            </TableRow>


        </>
    );
}, (prevProps, nextProps) => {
    // Custom comparison function for memo
    return (
        prevProps.row._id === nextProps.row._id &&
        prevProps.row.name === nextProps.row.name &&
        prevProps.row.balance === nextProps.row.balance &&
        prevProps.row.status === nextProps.row.status &&
        prevProps.row.createdAt === nextProps.row.createdAt &&
        prevProps.serialNumber === nextProps.serialNumber
    );
});

RecordTableRow.propTypes = {
    row: PropTypes.object.isRequired,
    serialNumber: PropTypes.number.isRequired,
};

RecordTableRow.displayName = 'RecordTableRow';