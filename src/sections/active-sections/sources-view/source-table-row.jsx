import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import PropTypes from 'prop-types';
import { memo } from 'react';

import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { Label } from 'src/components/label';
import { useBoolean } from 'src/hooks/use-boolean';
import EllipsisCellWithTooltip from 'src/theme/core/components/ellipsis-cell-with-tooltip';

import SourceDetailModal from './components/source-detail-modal';
import SourceFormModal from './components/source-form-modal';
import { SourceActiveEditModal, SourceApproveModal, SourceDeactivateModal } from './components/source-status-modals';
import { SOURCE_STATUS_COLORS, formatSourceList, formatSourceToken } from './source-options';

export const SourceTableRow = memo(
  ({ row, serialNumber }) => {
    const detail = useBoolean();
    const edit = useBoolean();
    const approve = useBoolean();
    const deactivate = useBoolean();
    const isDraft = row?.status === 'draft';
    const isActive = row?.status === 'active';

    const actions = [
      { key: 'details', icon: 'mdi:eye', tooltip: 'Details', onClick: detail.onTrue },
      {
        key: 'edit',
        icon: 'solar:pen-bold',
        tooltip: 'Edit',
        onClick: edit.onTrue,
        hidden: !isDraft && !isActive,
      },
      {
        key: 'approve',
        icon: 'solar:check-circle-bold',
        tooltip: 'Approve',
        color: 'success',
        onClick: approve.onTrue,
        hidden: isActive,
      },
      {
        key: 'deactivate',
        icon: 'solar:close-circle-bold',
        tooltip: 'Deactivate',
        color: 'error',
        onClick: deactivate.onTrue,
        hidden: !isActive,
      },
    ];

    return (
      <>
        <TableRow hover tabIndex={-1}>
          <TableCell sx={{ whiteSpace: 'nowrap' }}>{serialNumber}</TableCell>

          <TableCell sx={{ minWidth: 280, maxWidth: 360 }}>
            <Stack spacing={0.25}>
              <Typography variant="body2" noWrap>
                {row?.title || 'N/A'}
              </Typography>
              <Typography variant="caption" noWrap sx={{ color: 'text.disabled' }}>
                {row?.id || 'N/A'}
              </Typography>
            </Stack>
          </TableCell>

          <EllipsisCellWithTooltip maxWidth="220px">{row?.organisation || 'N/A'}</EllipsisCellWithTooltip>

          <TableCell sx={{ whiteSpace: 'nowrap' }}>{row?.year ?? 'N/A'}</TableCell>

          <EllipsisCellWithTooltip maxWidth="180px">{formatSourceList(row?.topics)}</EllipsisCellWithTooltip>

          <EllipsisCellWithTooltip maxWidth="140px">{formatSourceList(row?.motors)}</EllipsisCellWithTooltip>

          <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatSourceToken(row?.evidence_level)}</TableCell>

          <TableCell>
            <Label variant="soft" color={SOURCE_STATUS_COLORS[row?.status] || 'default'}>
              {formatSourceToken(row?.status)}
            </Label>
          </TableCell>

          <TableCell sx={{ whiteSpace: 'nowrap' }}>
            {row?.link ? (
              <Link href={row.link} target="_blank" rel="noopener noreferrer">
                Open
              </Link>
            ) : (
              'N/A'
            )}
          </TableCell>

          <TableCell>
            <GenericTableRowActions actions={actions} />
          </TableCell>
        </TableRow>

        <SourceDetailModal sourceId={row.id} open={detail.value} onClose={detail.onFalse} />

        <SourceFormModal sourceId={row.id} open={edit.value && isDraft} onClose={edit.onFalse} />

        <SourceActiveEditModal sourceId={row.id} open={edit.value && isActive} onClose={edit.onFalse} />

        <SourceApproveModal sourceId={row.id} open={approve.value} onClose={approve.onFalse} />

        <SourceDeactivateModal sourceId={row.id} open={deactivate.value} onClose={deactivate.onFalse} />
      </>
    );
  },
  (prevProps, nextProps) =>
    prevProps.row.id === nextProps.row.id &&
    prevProps.row.status === nextProps.row.status &&
    prevProps.row.updated_at === nextProps.row.updated_at &&
    prevProps.serialNumber === nextProps.serialNumber
);

SourceTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  serialNumber: PropTypes.number.isRequired,
};

SourceTableRow.displayName = 'SourceTableRow';
