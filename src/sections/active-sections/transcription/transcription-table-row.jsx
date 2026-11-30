import { Avatar, Box, Link, Stack } from '@mui/material';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import PropTypes from 'prop-types';
import { memo } from 'react';
import { useMockedUser } from 'src/auth/hooks';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { Iconify } from 'src/components/iconify';
import { Label } from 'src/components/label';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import EllipsisCellWithTooltip from 'src/theme/core/components/ellipsis-cell-with-tooltip';
import { fDate } from 'src/utils/format-time';

const MAX_VISIBLE = 1;

export const TranscriptionTableRow = memo(({ row, serialNumber }) => {

    const router = useRouter();

    const { user } = useMockedUser();

    const isDoctor = user?.permission === 2;

    const actions = [
        {
            key: 'details',
            icon: 'mdi:eye',
            tooltip: 'Details',
            onClick: () =>
                router.push(
                    !isDoctor
                        ? paths.adminDashboard.transcription.detail(row._id)
                        : paths.dashboard.transcription.detail(row._id)
                ),
        }

    ];

    const visibleSpecialties = row?.doctor?.specialties?.slice(0, MAX_VISIBLE);

    const remainingCount = row?.doctor?.specialties?.length - MAX_VISIBLE;


    return (
        <>
            <TableRow hover tabIndex={-1} >
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{serialNumber}</TableCell>

                {user?.permission === 0 && <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Stack spacing={2} direction="row" alignItems="center">
                        <Avatar alt={row?.doctor?.name} src={row?.doctor?.image} />

                        <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
                            <Link color="inherit"

                            >{row?.doctor?.name} </Link>

                            <Box sx={{ display: "flex", gap: 1 }}>
                                {visibleSpecialties?.length > 0 ? visibleSpecialties?.map((specialty, index) => <Label color="primary" key={index}>{specialty.title}</Label>) : 'N/A'}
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

                            >{row?.user?.name} </Link>
                            <Box component="span" sx={{ color: 'text.disabled' }}>
                                {row?.user?.email}
                            </Box>
                        </Stack>
                    </Stack>
                </TableCell>

                <EllipsisCellWithTooltip maxWidth='200px'>
                    {row?.voice?.transcription || 'N/A'}
                </EllipsisCellWithTooltip>


                <EllipsisCellWithTooltip maxWidth='200px'>
                    {row?.voice?.latestSummary?.summary?.riskPatterns?.join(",") || 'N/A'}
                </EllipsisCellWithTooltip>

                <TableCell align="center">

                    <Iconify icon={
                        (row?.voice?.latestSummary?.summary?.recommendations?.[0]?.priority === 'routine' && 'solar:double-alt-arrow-down-bold-duotone') ||
                        (row?.priority === 'soon' && 'solar:double-alt-arrow-right-bold-duotone') ||
                        'solar:double-alt-arrow-up-bold-duotone'
                    }
                        sx={{
                            mr: 0.5,
                            ...(row?.voice?.latestSummary?.summary?.recommendations?.[0]?.priority === 'routine' && {
                                color: 'info.main',
                            }),
                            ...(row?.voice?.latestSummary?.summary?.recommendations?.[0]?.priority === 'soon' && {
                                color: 'warning.main',
                            }),
                            ...(row?.voice?.latestSummary?.summary?.recommendations?.[0]?.priority === 'immediate' && {
                                color: 'error.main',
                            }),
                        }} />
                </TableCell>

                <TableCell align="center">
                    <Label
                        color={row?.voice?.latestSummary?.summary?.overallStatus === 'normal' ? 'success' : row?.status === "warning" ? "warning" : "error"}
                    >
                        {row?.voice?.latestSummary?.summary?.overallStatus}
                    </Label>
                </TableCell>
                <TableCell>
                    {fDate(row?.createdAt)}
                </TableCell>

                <TableCell align="center">
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <GenericTableRowActions actions={actions} />
                    </Box>
                </TableCell>

            </TableRow>
        </>
    );
});

TranscriptionTableRow.propTypes = {
    row: PropTypes.object.isRequired,
    serialNumber: PropTypes.number.isRequired,
};

TranscriptionTableRow.displayName = 'TranscriptionTableRow';