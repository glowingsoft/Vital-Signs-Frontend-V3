import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import PropTypes from 'prop-types';
import { memo } from 'react';

import { Avatar, Box, Link, Rating, Stack } from '@mui/material';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { Label } from 'src/components/label';
import { useBoolean } from 'src/hooks/use-boolean';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
// import { STATUS_OPTIONS } from './doctors-list-view';
import { fDate } from 'src/utils/format-time';
import { STATUS_OPTIONS } from './doctor-appointment-list';

export const AppointmentTableRow = memo(({ row, serialNumber, onDeleteRow }) => {

    const quickEdit = useBoolean();

    const router = useRouter();

    const actions = [
        {
            key: 'details',
            icon: 'mdi:eye',
            tooltip: 'Details',
            onClick: () => router.push(paths.dashboard.appointments.detail(row._id)),
        },
        // {
        //     key: 'edit',
        //     icon: 'solar:pen-bold',
        //     tooltip: 'Edit',
        //     color: quickEdit.value ? 'inherit' : 'default',
        //     onClick: (e) => {
        //         e.stopPropagation();
        //         quickEdit.onTrue();
        //     },
        // },

    ];

    const handleClose = () => {
        quickEdit.onFalse();
    }

    return (
        <>
            <TableRow hover tabIndex={-1} onClick={() => router.push(paths.dashboard.appointments.detail(1))}>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{serialNumber}</TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Stack spacing={2} direction="row" alignItems="center">
                        <Avatar alt={row.doctor.name} src={row.doctor.avatar} />

                        <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
                            <Link color="inherit" sx={{ cursor: "pointer" }} >{row.doctor.name} </Link>
                            <Box component="span" sx={{ color: 'text.disabled' }}>
                                {row.doctor.email}
                            </Box>
                        </Stack>
                    </Stack>
                </TableCell>
                <TableCell>
                    <Label color="primary">{row?.speciality || 'N/A'}</Label>
                </TableCell>
                <TableCell align='center'>
                    {row?.noOfExperiences ?? 'N/A'}
                </TableCell>

                <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
                    <Rating name="read-only" value={row?.rating || 0} precision={0.1} readOnly size="small" />
                </TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {fDate(row.createdAt)}
                </TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {row.startTime}
                </TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {row.endTime}
                </TableCell>

                <TableCell>
                    {row.duration}
                </TableCell>

                <TableCell>
                    <Label 
                     color={
                        STATUS_OPTIONS.find((option) => option.value === row.status.toLowerCase())?.color || 'default'
                     }
                    >{row.status}</Label>
                </TableCell>

                <TableCell>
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

AppointmentTableRow.propTypes = {
    row: PropTypes.object.isRequired,
    serialNumber: PropTypes.number.isRequired,
    onDeleteRow: PropTypes.func.isRequired,
};

AppointmentTableRow.displayName = 'AppointmentTableRow';