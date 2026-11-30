import { Box, Skeleton, TableBody, TableCell, TableRow } from '@mui/material';

const PatientLoadingSkeleton = ({ isAdmin }) => {
    return (
        <TableBody>
            {Array.from({ length: 10 }).map((_, index) => (
                <TableRow key={index}>
                    {/* Sr# */}
                    <TableCell>
                        <Skeleton variant="text" width={20} height={20} />
                    </TableCell>

                    {/* Avatar + Name/Email */}
                    <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                            <Skeleton variant="circular" width={40} height={40} />
                            <Box>
                                <Skeleton variant="text" width={100} height={18} />
                                <Skeleton variant="text" width={130} height={14} sx={{ mt: 0.5 }} />
                            </Box>
                        </Box>
                    </TableCell>

                    {/* Phone */}
                    <TableCell>
                        <Skeleton variant="text" width={120} height={18} />
                    </TableCell>

                    {/* Country */}
                    <TableCell>
                        <Skeleton variant="text" width={70} height={18} />
                    </TableCell>

                    {/* Appointments */}
                    <TableCell align="center">
                        <Skeleton variant="text" width={30} height={18} sx={{ mx: "auto" }} />
                    </TableCell>

                    {/* Records */}
                    <TableCell align="center">
                        <Skeleton variant="text" width={50} height={18} sx={{ mx: "auto" }} />
                    </TableCell>

                    {/* Alert */}
                    <TableCell align="center">
                        <Skeleton variant="text" width={20} height={18} sx={{ mx: "auto" }} />
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                        <Skeleton variant="rounded" width={60} height={23} />
                    </TableCell>

                    {/* Actions */}
                    <TableCell>
                        <Box sx={{ display: "flex", gap: 1 }}>
                            {isAdmin && <Skeleton variant="circular" width={28} height={28} />}
                            <Skeleton variant="circular" width={28} height={28} />
                        </Box>
                    </TableCell>
                </TableRow>
            ))}
        </TableBody>
    )
}

export default PatientLoadingSkeleton;