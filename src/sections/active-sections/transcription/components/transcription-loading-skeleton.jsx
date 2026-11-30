import { Box, Skeleton, TableBody, TableCell, TableRow } from '@mui/material';

const TranscriptionLoadingSkeleton = ({ isAdmin }) => {
    return (
        <TableBody>
            {Array.from({ length: 10 }).map((_, index) => (
                <TableRow key={index}>
                    {/* Sr# */}
                    <TableCell>
                        <Skeleton variant="text" width={20} height={20} />
                    </TableCell>

                    {isAdmin && <TableCell sx={{ width: "290px" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                            <Skeleton variant="circular" width={40} height={40} />
                            <Box>
                                <Skeleton variant="text" width={100} height={18} />
                                <Skeleton variant="text" width={130} height={14} sx={{ mt: 0.5 }} />
                            </Box>
                        </Box>
                    </TableCell>}

                    <TableCell sx={{ width: "290px" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                            <Skeleton variant="circular" width={40} height={40} />
                            <Box>
                                <Skeleton variant="text" width={100} height={18} />
                                <Skeleton variant="text" width={130} height={14} sx={{ mt: 0.5 }} />
                            </Box>
                        </Box>
                    </TableCell>

                    <TableCell >
                        <Skeleton variant="text" width={120} height={18} />
                    </TableCell>

                    <TableCell >
                        <Skeleton variant="text" width={120} height={18} sx={{ mx: "auto" }} />
                    </TableCell>

                    <TableCell >
                        <Skeleton variant="text" width={20} height={18} />
                    </TableCell>

                    <TableCell>
                        <Skeleton variant="rounded" width={60} height={23} />
                    </TableCell>
                    <TableCell >
                        <Skeleton variant="text" width={100} height={18} sx={{ mx: "auto" }} />
                    </TableCell>

                    {/* Actions */}
                    <TableCell>
                        <Box sx={{ display: "flex", gap: 1, justifyContent: "center", alignItems: "center" }}>
                            <Skeleton variant="circular" width={28} height={28} />
                        </Box>
                    </TableCell>
                </TableRow>
            ))}
        </TableBody>
    )
}

export default TranscriptionLoadingSkeleton;