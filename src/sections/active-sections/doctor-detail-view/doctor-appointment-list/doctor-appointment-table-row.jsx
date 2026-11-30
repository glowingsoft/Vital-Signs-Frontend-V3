import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import PropTypes from 'prop-types';
import { memo } from 'react';

import { Avatar, Box, Link, Rating, Stack, Typography } from '@mui/material';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { Label } from 'src/components/label';
import { useBoolean } from 'src/hooks/use-boolean';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
// import { STATUS_OPTIONS } from './doctors-list-view';
import { fDate, formatTimeWithAmPm } from 'src/utils/format-time';
import { STATUS_OPTIONS } from './doctor-appointment-list';
import { useMockedUser } from 'src/auth/hooks';

export const DoctorAppointmentTableRow = memo(({ row, serialNumber }) => {

    const quickEdit = useBoolean();

    const router = useRouter();

    const { user } = useMockedUser();

    const adminPermisstion = user?.permission === 0;

    const actions = [
        {
            key: 'details',
            icon: 'mdi:eye',
            tooltip: 'Details',
            onClick: () => router.push(adminPermisstion ? paths.adminDashboard.appointments.detail(row._id) : paths.dashboard.appointments.detail(row._id)),
        },

    ];

    const handleClose = () => {
        quickEdit.onFalse();
    }

    return (
        <>
            <TableRow hover tabIndex={-1} >
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{serialNumber}</TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Stack spacing={2} direction="row" alignItems="center">
                        <Avatar alt={row?.user?.name} src={row?.user?.image} />

                        <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
                            <Link color="inherit" 
                            // sx={{ cursor: "pointer" }}

                                // onClick={() => adminPermisstion ?

                                //     router.push(paths.adminDashboard.patients.detail(row.user._id), { state: { patient: row.user } }) :

                                //     router.push(paths.dashboard.patients.detail(row.user._id), { state: { patient: row.user } })}
                                    >{row.user.name} </Link>

                            <Box component="span" sx={{ color: 'text.disabled' }}>
                                {row?.user?.email}
                            </Box>
                        </Stack>
                    </Stack>
                </TableCell>

                <TableCell align="center" sx={{ whiteSpace: 'nowrap' }}>
                    {fDate(row.createdAt)}
                </TableCell>
                <TableCell align="center" sx={{ whiteSpace: 'nowrap' }}>
                    {formatTimeWithAmPm(row.startTime)}
                </TableCell>
                <TableCell align="center" sx={{ whiteSpace: 'nowrap' }}>
                    {formatTimeWithAmPm(row.endTime)}
                </TableCell>

                <TableCell align='center'>
                    {row.duration} <Typography component={"span"} sx={{ textTransform: "capitalize" }}>{row?.unit}</Typography>
                </TableCell>

                <TableCell align='center'>
                    <Label
                        color={
                            STATUS_OPTIONS.find((option) => option.value === row.status.toLowerCase())?.color || 'default'
                        }
                    >{row.status}</Label>
                </TableCell>

                <TableCell>
                    <GenericTableRowActions actions={actions} />
                </TableCell>
            </TableRow >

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

DoctorAppointmentTableRow.propTypes = {
    row: PropTypes.object.isRequired,
    serialNumber: PropTypes.number.isRequired,
    onDeleteRow: PropTypes.func.isRequired,
};

DoctorAppointmentTableRow.displayName = 'DoctorAppointmentTableRow';