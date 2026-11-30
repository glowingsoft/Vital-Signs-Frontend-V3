import { Card, CardContent, CardHeader } from '@mui/material'

const DoctorAboutDetail = ({ about }) => {
    return (
        <Card>
            <CardHeader title="About" />
            <CardContent>
                {about || "No information available"}
            </CardContent>
        </Card>
    )
}

export default DoctorAboutDetail