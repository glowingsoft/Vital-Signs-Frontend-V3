import { Box } from '@mui/material';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import PropTypes from 'prop-types';
import { memo } from 'react';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';

import EllipsisCellWithTooltip from 'src/theme/core/components/ellipsis-cell-with-tooltip';
import { fNumber } from 'src/utils/format-number';

export const HospitalTableRow = memo(({ row, serialNumber }) => {

    const actions = [
        {
            key: 'details',
            icon: 'mdi:eye',
            tooltip: 'Details',
            onClick: () => window.open("https://maps.app.goo.gl/BY63ETnkQnis1NvF7", "_blank")
        }

    ];


    return (
        <>
            <TableRow hover tabIndex={-1}>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{serialNumber}</TableCell>

                <EllipsisCellWithTooltip maxWidth='150px'>
                    {row.name || "---"}
                </EllipsisCellWithTooltip>

                <EllipsisCellWithTooltip maxWidth='200px'>
                    {row?.location || 'N/A'}
                </EllipsisCellWithTooltip>

                <EllipsisCellWithTooltip maxWidth='200px'>
                    {row?.areaLevel?.slice(0, 1)?.toUpperCase() + row?.areaLevel?.slice(1) || 'N/A'}
                </EllipsisCellWithTooltip>

                <TableCell align="center">
                    {fNumber(row?.selectedBy)}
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

HospitalTableRow.propTypes = {
    row: PropTypes.object.isRequired,
    serialNumber: PropTypes.number.isRequired,
    onDeleteRow: PropTypes.func.isRequired,
};

HospitalTableRow.displayName = 'HospitalTableRow';