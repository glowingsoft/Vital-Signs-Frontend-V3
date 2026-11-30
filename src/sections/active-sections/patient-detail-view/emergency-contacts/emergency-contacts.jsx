import { Avatar, Card, CardContent, CardHeader, Grid, Stack, Typography } from '@mui/material';
import { Label } from 'src/components/label';

const ContactTypes = {
    primary: 1,
    secondary: 2,
    third: 3
}


const EmergencyContacts = ({ contactTypes }) => {

    const sortedContacts = [...contactTypes].sort(
        (a, b) => ContactTypes[a.type] - ContactTypes[b.type]
    );

    

    return (
        <Card>
            <CardHeader title="Emergency Contacts" />
            <CardContent>

                {sortedContacts?.length > 0 ? <Grid container spacing={2}>

                    {sortedContacts?.map((contactType) => (

                        <Grid item xs={12} sm={6} md={4} key={contactType._id}>
                            <EmergencyContactItem contactType={contactType} />
                        </Grid>
                    ))}
                </Grid> :

                    <Typography variant="body2" sx={{ mb: 3, textAlign: "center" }}>
                        No Emergency Contacts
                    </Typography>
                }

            </CardContent>
        </Card>
    )
}

export default EmergencyContacts



const EmergencyContactItem = ({ contactType }) => {

    return (
        <Card elevation={0}>
            <CardContent>
                <Stack direction={"row"} alignItems={"center"} spacing={2}>
                    <AvatarIcon contactType={contactType} />
                    <Stack spacing={0.5}>
                        <Typography variant='body2'>{contactType?.contact}</Typography>
                        <Label
                            sx={{ borderRadius: "10px" }}
                            color={
                                (contactType?.type === "primary" && "primary") ||
                                (contactType?.type === "secondary" && "warning") ||
                                (contactType?.type === "third" && "error")
                            }>{contactType.type}</Label>
                    </Stack>

                </Stack>
            </CardContent>

        </Card >
    )
}

const AvatarIcon = ({ contactType }) => {
    return (
        <Avatar variant='rounded' sx={{ width: 45, height: 45 }} src={contactType?.image} alt={contactType?.contact} >{contactType?.contact?.split(" ").map((item) => item.charAt(0))}</Avatar>
    )
}


