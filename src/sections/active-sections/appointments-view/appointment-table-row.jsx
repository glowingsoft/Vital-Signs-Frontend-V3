import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import PropTypes from 'prop-types';
import { memo } from 'react';

import { Avatar, Box, Link, Stack, Typography } from '@mui/material';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { Label } from 'src/components/label';
import { useBoolean } from 'src/hooks/use-boolean';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
// import { STATUS_OPTIONS } from './doctors-list-view';
import { useMockedUser } from 'src/auth/hooks';
import { fDate, formatTimeWithAmPm, fTime } from 'src/utils/format-time';
import { STATUS_OPTIONS } from './appointments-list-view';
import { useUpdateAppointmentStatusMutation } from 'src/store/Reducer/appointment-api';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { LoadingButton } from '@mui/lab';
import { toast } from 'src/components/snackbar';
import QuickCancelledAppointmentModal from './components/quick-cancelled-appointment-modal';
import QuickStatusChangeModal from './components/quick-staus-change-modal';

const MAX_VISIBLE = 1;

export const AppointmentTableRow = memo(({ row, serialNumber }) => {

    const confirm = useBoolean();

    const cancal = useBoolean();

    const edit = useBoolean();

    const router = useRouter();

    const { user } = useMockedUser();

    const [updateAppointmentStatus, { isLoading }] = useUpdateAppointmentStatusMutation();

    const isDoctor = user?.permission === 2;

    const actions = [
        {
            key: 'details',
            icon: 'mdi:eye',
            tooltip: 'Details',
            onClick: () =>
                router.push(
                    !isDoctor
                        ? paths.adminDashboard.appointments.detail(row._id)
                        : paths.dashboard.appointments.detail(row._id)
                ),
        },

        isDoctor && row?.status === 'pending' && {
            key: 'confirm',
            color: 'success',
            icon: 'lets-icons:check-fill',
            tooltip: 'Confirm',
            onClick: () => confirm.onTrue(),
        },
        isDoctor && row?.status === 'confirmed' && {
            key: 'edit',
            icon: 'solar:pen-bold',
            tooltip: 'Edit',
            onClick: () => edit.onTrue(),
        },

        isDoctor && row?.status === 'pending' && {
            key: 'cancelled',
            color: 'error',
            icon: 'wordpress:not-allowed',
            tooltip: 'Cancelled',
            onClick: () => cancal.onTrue(),
        },
        isDoctor && row?.status === 'confirmed' && {
            key: 'chat',
            icon: 'fluent:chat-16-filled',
            tooltip: 'Chat',
            onClick: () => router.push(`${paths.dashboard.chat}?id=${row?.user?._id}`, { state: { user: row?.user } }),
        },

    ].filter(Boolean);



    const handleConfirmAppintment = async () => {

        let response = await updateAppointmentStatus({ id: row?._id, data: { status: "confirmed" } });

        if (!response?.error) {
            toast.success("Appointment confirmed successfully");
        }

    }

    const visibleSpecialties = row?.doctor?.specialties?.slice(0, MAX_VISIBLE);

    const remainingCount = row?.doctor?.specialties?.length - MAX_VISIBLE;

    return (
        <>
            <TableRow hover tabIndex={-1} >
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{serialNumber}</TableCell>

                {!isDoctor && <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Stack spacing={2} direction="row" alignItems="center">
                        <Avatar alt={row?.doctor?.user?.name} src={row?.doctor?.user?.image} />

                        <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
                            <Link color="inherit"

                            >{row?.doctor?.user?.name} </Link>

                            <Box sx={{ display: "flex", gap: 1 }}>
                                {visibleSpecialties?.length > 0 ? visibleSpecialties?.map((specialty) => <Label color="primary" key={specialty._id}>{specialty?.title}</Label>) : 'N/A'}
                                {remainingCount > 0 && (
                                    <Label
                                        color="primary"
                                    >{`+${remainingCount} more`}</Label>
                                )}
                            </Box>
                        </Stack>
                    </Stack>
                </TableCell>
                }
                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Stack spacing={2} direction="row" alignItems="center">
                        <Avatar alt={row?.user?.name} src={row.user?.image} />

                        <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
                            <Link color="inherit"

                            >{row.user.name} </Link>
                            <Box component="span" sx={{ color: 'text.disabled' }}>
                                {row.user.email}
                            </Box>
                        </Stack>
                    </Stack>
                </TableCell>

                <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
                    {fDate(row?.date)}
                </TableCell>
                <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
                    {formatTimeWithAmPm(row?.startTime)}
                </TableCell>
                <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
                    {formatTimeWithAmPm(row?.endTime)}
                </TableCell>

                <TableCell align='center'>
                    {row?.duration} <Typography component={"span"} sx={{ textTransform: "capitalize" }}>{row?.unit}</Typography>
                </TableCell>

                <TableCell>
                    <Label
                        color={
                            STATUS_OPTIONS.find((option) => option.value === row?.status?.toLowerCase())?.color || 'default'
                        }
                    >{row.status}</Label>
                </TableCell>

                <TableCell sx={{ display: "flex", justifyContent: 'center', alignItems: "center" }}>
                    <GenericTableRowActions actions={actions} />
                </TableCell>
            </TableRow >

            <QuickStatusChangeModal
                currentUser={row}
                open={edit.value}
                onClose={edit.onFalse}
            />

            <QuickCancelledAppointmentModal
                currentUser={row}
                open={cancal.value}
                onClose={cancal.onFalse}
            />

            <ConfirmDialog
                open={confirm.value}
                onClose={confirm.onFalse}
                title="Confirm Appointment"
                content={"Are you sure you want to confirm this appointment?"}
                action={
                    <LoadingButton
                        variant="contained"
                        color="success"
                        onClick={handleConfirmAppintment}
                        loading={isLoading}
                    >
                        Confirm
                    </LoadingButton>
                }
            />

        </>
    );
});

AppointmentTableRow.propTypes = {
    row: PropTypes.object.isRequired,
    serialNumber: PropTypes.number.isRequired,
};

AppointmentTableRow.displayName = 'AppointmentTableRow';