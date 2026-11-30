import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import PropTypes from 'prop-types';
import { memo } from 'react';

import { Box, Link, Stack } from '@mui/material';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { Label } from 'src/components/label';
import { useBoolean } from 'src/hooks/use-boolean';
import SupervisorAvatar from './components/supervisor-avatar';
import SupervisorDetailModal from './components/supervisor-detail-modal';
import SupervisorFormModal from './components/supervisor-form-modal';
import EllipsisCellWithTooltip from 'src/theme/core/components/ellipsis-cell-with-tooltip';
import { fDate } from 'src/utils/format-time';
import { fNumber } from 'src/utils/format-number';

const STATUS_COLORS = {
  active: 'success',
  inactive: 'error',
  blocked: 'error',
};

export const SupervisorTableRow = memo(
  ({ row, serialNumber }) => {
    const detail = useBoolean();
    const edit = useBoolean();

    const actions = [
      { key: 'details', icon: 'mdi:eye', tooltip: 'Details', onClick: detail.onTrue },
      { key: 'edit', icon: 'solar:pen-bold', tooltip: 'Edit', onClick: edit.onTrue },
    ];

    return (
      <>
    <TableRow hover tabIndex={-1}>
      <TableCell sx={{ whiteSpace: 'nowrap' }}>{serialNumber}</TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap' }}>
        <Stack spacing={2} direction="row" alignItems="center">
          <SupervisorAvatar name={row?.user?.name} src={row?.user?.image} />

          <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
            <Link color="inherit">{row?.user?.name}</Link>
            <Box component="span" sx={{ color: 'text.disabled' }}>
              {row?.user?.email}
            </Box>
          </Stack>
        </Stack>
      </TableCell>

      <EllipsisCellWithTooltip maxWidth="150px">{row?.user?.phone || '---'}</EllipsisCellWithTooltip>

      <TableCell sx={{ whiteSpace: 'nowrap' }}>{row?.region || 'N/A'}</TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap' }}>{row?.license_number || 'N/A'}</TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap' }}>{row?.license_state || 'N/A'}</TableCell>

      <TableCell align="center" sx={{ whiteSpace: 'nowrap' }}>
        {fNumber(row?.doctors_count) ?? 0}
      </TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap' }}>{row?.createdAt ? fDate(row.createdAt) : 'N/A'}</TableCell>

      <TableCell>
        <Label variant="soft" color={STATUS_COLORS[row?.status] || 'default'}>
          {row?.status || 'N/A'}
        </Label>
      </TableCell>

      <TableCell>
        <GenericTableRowActions actions={actions} />
      </TableCell>
    </TableRow>

    <SupervisorDetailModal id={row._id} open={detail.value} onClose={detail.onFalse} />

    <SupervisorFormModal supervisorId={row._id} open={edit.value} onClose={edit.onFalse} />
      </>
    );
  },
  (prevProps, nextProps) =>
    prevProps.row._id === nextProps.row._id &&
    prevProps.row.status === nextProps.row.status &&
    prevProps.row.updatedAt === nextProps.row.updatedAt &&
    prevProps.serialNumber === nextProps.serialNumber
);

SupervisorTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  serialNumber: PropTypes.number.isRequired,
};

SupervisorTableRow.displayName = 'SupervisorTableRow';
