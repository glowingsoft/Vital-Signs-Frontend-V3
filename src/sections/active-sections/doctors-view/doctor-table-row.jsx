import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import PropTypes from 'prop-types';
import { memo } from 'react';

import { Avatar, Box, Link, Rating, Stack } from '@mui/material';
import { useMockedUser } from 'src/auth/hooks';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { Label } from 'src/components/label';
import { useBoolean } from 'src/hooks/use-boolean';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
import EllipsisCellWithTooltip from 'src/theme/core/components/ellipsis-cell-with-tooltip';
import { fNumber } from 'src/utils/format-number';
import QuickStatusChangeModal from './components/quick-status-change-modal';
import { STATUS_OPTIONS } from './doctors-list-view';

const MAX_VISIBLE = 1;

export const DoctorTableRow = memo(({ row, serialNumber }) => {

  const quickEdit = useBoolean();

  const router = useRouter();

  const { user } = useMockedUser();

  const actions = [
    {
      key: 'details',
      icon: 'mdi:eye',
      tooltip: 'Details',
      onClick: () => router.push(user.permission === 0 ? paths.adminDashboard.doctor.detail(row?.user?._id) : paths.dashboard.doctor.detail(row?.user?._id), { state: { user: row } }),
    },
    {
      key: 'edit',
      icon: 'solar:pen-bold',
      tooltip: 'Edit',
      color: quickEdit.value ? 'inherit' : 'default',
      onClick: (e) => {
        e.stopPropagation();
        quickEdit.onTrue();
      },
    },

  ];

  const handleClose = () => {
    quickEdit.onFalse();
  }

  const visibleSpecialties = row?.specialties?.slice(0, MAX_VISIBLE);

  const remainingCount = row?.specialties?.length - MAX_VISIBLE;

  return (
    <>
      <TableRow hover tabIndex={-1} >
        <TableCell sx={{ whiteSpace: 'nowrap' }}>{serialNumber}</TableCell>

        <TableCell sx={{ whiteSpace: 'nowrap' }}>
          <Stack spacing={2} direction="row" alignItems="center">
            <Avatar alt={row?.user?.name} src={row?.user?.image} />

            <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
              <Link color="inherit"
              >{row?.user?.name}
              </Link>
              <Box component="span" sx={{ color: 'text.disabled' }}>
                {row?.user?.email}
              </Box>
            </Stack>
          </Stack>
        </TableCell>
        <TableCell sx={{ maxWidth: '200px' }} >
          <Box sx={{ display: "flex", gap: 1 }}>
            {visibleSpecialties?.length > 0 ? visibleSpecialties?.map((specialty) => <Label color="primary" key={specialty._id}>{specialty?.title}</Label>) : 'N/A'}
            {remainingCount > 0 && (
              <Label
                color="primary"
              >{`+${remainingCount} more`}</Label>
            )}
          </Box>
        </TableCell>
        <TableCell align='center'>
          {row?.experience ?? 'N/A'}
        </TableCell>
        <EllipsisCellWithTooltip maxWidth='150px'>
          {row?.user?.phone || "---"}
        </EllipsisCellWithTooltip>

        <TableCell sx={{ textTransform: 'capitalize', whiteSpace: 'nowrap' }} align='center'>
          {row?.user?.gender || 'N/A'}
        </TableCell>

        <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
          {fNumber(row?.appointments) ?? 'N/A'}
        </TableCell>

        <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
          <Rating name="read-only" value={row?.averageRating || 0} precision={0.1} readOnly size="small" />
        </TableCell>
        <TableCell >
          <Label
            variant="soft"
            color={STATUS_OPTIONS.find((option) => option.value === row?.user?.status)?.color}
          >
            {row?.user?.status || 'N/A'}
          </Label>
        </TableCell>

        <TableCell>
          <GenericTableRowActions actions={actions} />
        </TableCell>
      </TableRow>

      <QuickStatusChangeModal
        currentUser={row}
        open={quickEdit.value}
        onClose={handleClose}
      />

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

DoctorTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  serialNumber: PropTypes.number.isRequired,
  onDeleteRow: PropTypes.func.isRequired,
};

DoctorTableRow.displayName = 'DoctorTableRow';