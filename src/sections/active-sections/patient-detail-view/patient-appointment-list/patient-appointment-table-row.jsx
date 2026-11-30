import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import PropTypes from 'prop-types';
import { memo } from 'react';

import { Avatar, Box, Link, Rating, Stack, Typography } from '@mui/material';
import { useMockedUser } from 'src/auth/hooks';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { Label } from 'src/components/label';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
import { fDate, formatTimeWithAmPm } from 'src/utils/format-time';
import { STATUS_OPTIONS } from './patient-appointment-list';

const MAX_VISIBLE = 1;

export const PatientAppointmentTableRow = memo(({ row, serialNumber }) => {

    const router = useRouter();

    const { user } = useMockedUser();

    const actions = [
        {
            key: 'details',
            icon: 'mdi:eye',
            tooltip: 'Details',
            onClick: () => router.push(user.permission === 0 ? paths.adminDashboard.appointments.detail(row._id) : paths.dashboard.appointments.detail(row._id)),
        },

    ];


    const visibleSpecialties = row?.doctor?.specialties?.slice(0, MAX_VISIBLE);

    const remainingCount = row?.doctor?.specialties?.length - MAX_VISIBLE;

    return (
        <>
            <TableRow hover tabIndex={-1} >
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{serialNumber}</TableCell>

                {user?.permission === 0 ? <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Stack spacing={2} direction="row" alignItems="center">
                        <Avatar alt={row.doctor?.user?.name} src={row.doctor?.user.image} />

                        <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
                            <Link color="inherit"

                            >
                                {row.doctor?.user?.name} </Link>
                            <Box component="span" sx={{ color: 'text.disabled' }}>
                                {row.doctor?.user?.email}
                            </Box>
                        </Stack>
                    </Stack>
                </TableCell> :

                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Stack spacing={2} direction="row" alignItems="center">
                            <Avatar alt={row?.user?.name} src={row?.user.image} />

                            <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
                                <Link color="inherit"

                                >
                                    {row?.user?.name} </Link>
                                <Box component="span" sx={{ color: 'text.disabled' }}>
                                    {row?.user?.email}
                                </Box>
                            </Stack>
                        </Stack>
                    </TableCell>

                }
                {user?.permission === 0 && <TableCell>

                    <Box sx={{ display: "flex", gap: 1 }}>
                        {visibleSpecialties?.length > 0 ? visibleSpecialties?.map((specialty) => <Label color="primary" key={specialty._id}>{specialty?.title}</Label>) : 'N/A'}
                        {remainingCount > 0 && (
                            <Label
                                color="primary"
                            >{`+${remainingCount} more`}</Label>
                        )}
                    </Box>
                </TableCell>}
                {user?.permission === 0 && <TableCell align='center'>
                    {row?.doctor?.experience ?? 'N/A'}
                </TableCell>}

                {user?.permission === 0 && <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
                    <Rating name="read-only" value={row?.rating || 0} precision={0.1} readOnly size="small" />
                </TableCell>}

                <TableCell align="center" sx={{ whiteSpace: 'nowrap' }}>
                    {fDate(row.date)}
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
});

PatientAppointmentTableRow.propTypes = {
    row: PropTypes.object.isRequired,
    serialNumber: PropTypes.number.isRequired,
};

PatientAppointmentTableRow.displayName = 'PatientAppointmentTableRow';