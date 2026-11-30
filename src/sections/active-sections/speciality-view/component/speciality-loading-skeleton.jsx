import { Box, Skeleton, TableBody, TableCell, TableRow } from '@mui/material';

const SpecialityLoadingSkeleton = () => {
    return (
        <TableBody>
            {Array.from({ length: 10 }).map((_, index) => (
                <TableRow key={index}>
                    {/* Sr# */}
                    <TableCell>
                        <Skeleton variant="text" width={20} height={20} />
                    </TableCell>

                    {/* Phone */}
                    <TableCell >
                        <Skeleton variant="text" width={120} height={18} />
                    </TableCell>

                    <TableCell align="center">
                        <Skeleton variant="text" width={30} height={18} sx={{ mx: "auto" }} />
                    </TableCell>

                    <TableCell >
                        <Skeleton variant="text" width={400} height={18} />
                    </TableCell>

                    {/* Status */}
                    <TableCell align="center">
                        <Skeleton variant="rounded" width={60} height={23} sx={{mx:"auto"}} />
                    </TableCell>

                    {/* Actions */}
                    <TableCell>
                        <Box sx={{ display: "flex", gap: 1 }}>
                            <Skeleton variant="circular" width={28} height={28} />
                            <Skeleton variant="circular" width={28} height={28} />
                        </Box>
                    </TableCell>
                </TableRow>
            ))}
        </TableBody>
    )
}

export default SpecialityLoadingSkeleton;