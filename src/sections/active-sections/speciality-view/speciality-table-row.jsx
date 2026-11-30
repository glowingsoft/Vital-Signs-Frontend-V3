import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import PropTypes from 'prop-types';
import { memo } from 'react';

import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { Label } from 'src/components/label';
import { useBoolean } from 'src/hooks/use-boolean';
import EllipsisCellWithTooltip from 'src/theme/core/components/ellipsis-cell-with-tooltip';
import QuickAddEditSpecialityModal from './component/quick-add-edit-speciality-modal';
import { STATUS_OPTIONS } from './speciality-list-view';
import { useUpdateSpecialityMutation } from 'src/store/Reducer/speciality-api';
import { Box, CircularProgress } from '@mui/material';
import { toast } from 'src/components/snackbar';

export const SpecialityTableRow = memo(({ row, serialNumber, onDeleteRow, setCurrentSpeciality, currentSpeciality }) => {

    const quickEdit = useBoolean();

    const [updateSpeciality, { isLoading }] = useUpdateSpecialityMutation();

    const actions = [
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
        {
            key: 'Delete',
            icon: 'fluent:delete-20-filled',
            tooltip: 'Delete',
            color: 'error',
            onClick: (e) => {
                onDeleteRow(row._id);
            }
        },

    ];

    const handleStatusChange = async (row) => {

        setCurrentSpeciality(row);

        if (row?.doctorCount > 0) {
            toast.error('This speciality cannot be updated because doctors are already assigned to it.');
        }
        else {

            let response = await updateSpeciality({
                id: row?._id, data: {
                    status: row?.status === "active" ? "inactive" : "active"
                }
            });

            if (!response.error) {
                toast.success('Speciality status updated successfully');
                setCurrentSpeciality(null)
            }
        }

    }


    return (
        <>
            <TableRow hover tabIndex={-1} >
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{serialNumber}</TableCell>

                <EllipsisCellWithTooltip maxWidth='150px'>
                    {row?.title || "---"}
                </EllipsisCellWithTooltip>

                <TableCell align='center'>
                    {row?.doctorCount ?? "---"}
                </TableCell>

                <EllipsisCellWithTooltip maxWidth='350px'>
                    {row?.description || "---"}
                </EllipsisCellWithTooltip>

                <TableCell align="center">
                    {(row?._id === currentSpeciality?._id) && isLoading ?
                        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                            <CircularProgress size={20} />
                        </Box>
                        : <Label
                            variant="soft"
                            sx={{ cursor: "pointer" }}
                            onClick={() => handleStatusChange(row)}
                            color={STATUS_OPTIONS.find((option) => option.value === row.status)?.color}
                        >
                            {row.status || 'N/A'}
                        </Label>}
                </TableCell>

                <TableCell>
                    <GenericTableRowActions actions={actions} />
                </TableCell>
            </TableRow>
            <QuickAddEditSpecialityModal
                currentUser={row}
                open={quickEdit.value}
                onclose={quickEdit.onFalse}
            />

        </>
    );
});

SpecialityTableRow.propTypes = {
    row: PropTypes.object.isRequired,
    serialNumber: PropTypes.number.isRequired,
    onDeleteRow: PropTypes.func.isRequired,
};

SpecialityTableRow.displayName = 'SpecialityTableRow';