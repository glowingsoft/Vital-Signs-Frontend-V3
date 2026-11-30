import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import PropTypes from 'prop-types';
import { memo } from 'react';

import { Avatar, Box, Link, Stack } from '@mui/material';
import { useMockedUser } from 'src/auth/hooks';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { Label } from 'src/components/label';
import { useBoolean } from 'src/hooks/use-boolean';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
import EllipsisCellWithTooltip from 'src/theme/core/components/ellipsis-cell-with-tooltip';
import { fNumber } from 'src/utils/format-number';
import QuickStatusChangeModal from './components/quick-status-change-modal';
import { STATUS_OPTIONS } from './patients-list-view';

export const PatientTableRow = memo(({ row, serialNumber }) => {

  const quickEdit = useBoolean();

  const router = useRouter();

  const { user } = useMockedUser();

  const actions = [
    {
      key: 'details',
      icon: 'mdi:eye',
      tooltip: 'Details',
      onClick: () => router.push(user?.permission === 0 ? paths.adminDashboard.patients.detail(row?._id) : paths.dashboard.patients.detail(row._id), { state: { patient: row } }),
    },
    (user?.permission === 0 && {
      key: 'edit',
      icon: 'solar:pen-bold',
      tooltip: 'Edit',
      color: quickEdit.value ? 'inherit' : 'default',
      onClick: (e) => {
        e.stopPropagation();
        quickEdit.onTrue();
      },
    } ),

  ].filter(Boolean);

  const handleClose = () => {
    quickEdit.onFalse();
  }

  return (
    <>
      <TableRow hover tabIndex={-1}>
        <TableCell sx={{ whiteSpace: 'nowrap' }}>{serialNumber}</TableCell>

        <TableCell sx={{ whiteSpace: 'nowrap' }}>
          <Stack spacing={2} direction="row" alignItems="center">
            <Avatar alt={row.name} src={row.image} />

            <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
              <Link color="inherit"
              // sx={{ cursor: "pointer" }} 
              // onClick={() => router.push(
              //   user?.permission === 0 ? paths.adminDashboard.patients.detail(row._id) : paths.dashboard.patients.detail(row._id), { state: { patient: row } })}
              >{row.name} </Link>
              <Box component="span" sx={{ color: 'text.disabled' }}>
                {row.email}
              </Box>
            </Stack>
          </Stack>
        </TableCell>
        <EllipsisCellWithTooltip maxWidth='150px'>
          {row?.phone || "---"}
        </EllipsisCellWithTooltip>

        <EllipsisCellWithTooltip maxWidth='200px'>
          {row?.country || 'N/A'}
        </EllipsisCellWithTooltip>

        <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
          {fNumber(row?.appointments) ?? 'N/A'}
        </TableCell>
        <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
          {fNumber(row?.records) ?? 'N/A'}
        </TableCell>

        <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
          {fNumber(row?.alerts) ?? 'N/A'}
        </TableCell>

        <TableCell >
          <Label
            variant="soft"
            color={STATUS_OPTIONS.find((option) => option.value === row.status)?.color}
          >
            {row.status || 'N/A'}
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

PatientTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  serialNumber: PropTypes.number.isRequired,
  onDeleteRow: PropTypes.func.isRequired,
};

PatientTableRow.displayName = 'PatientTableRow';