import { Box } from '@mui/material';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import PropTypes from 'prop-types';
import { memo } from 'react';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { Label } from 'src/components/label';

import EllipsisCellWithTooltip from 'src/theme/core/components/ellipsis-cell-with-tooltip';
import { fDate } from 'src/utils/format-time';

export const SpecialistTableRow = memo(({ row, serialNumber }) => {

    const actions = [
        {
            key: 'details',
            icon: 'mdi:eye',
            tooltip: 'Details',
            onClick: () => window.open("https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", "_blank")
        }

    ];

    return (
        <>
            <TableRow hover tabIndex={-1}>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{serialNumber}</TableCell>

                <EllipsisCellWithTooltip maxWidth='150px'>
                    {row?.name || "---"}
                </EllipsisCellWithTooltip>

                <EllipsisCellWithTooltip maxWidth='150px'>
                    {row?.email || "---"}
                </EllipsisCellWithTooltip>

                <TableCell>
                    <Label color="primary">{row?.patient?.name || 'N/A'}</Label>
                </TableCell>

                <TableCell align="center">
                    {fDate(row?.createdAt) || '--'}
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

SpecialistTableRow.propTypes = {
    row: PropTypes.object.isRequired,
    serialNumber: PropTypes.number.isRequired,
    onDeleteRow: PropTypes.func.isRequired,
};

SpecialistTableRow.displayName = 'SpecialistTableRow';