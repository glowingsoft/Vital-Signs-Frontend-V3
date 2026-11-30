import { CardMedia } from '@mui/material';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';

export default function DownloadButtons(props) {
 
    return (
        <Box sx={{ width: '170px', padding: '0px', }}>
            <Card
                sx={{
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    backgroundColor: props.backgrounColor,
                    justifyContent: 'center',
                    boxShadow: 5,
                    padding: '.6rem 0rem',
                    textAlign: 'center',
                    height: props.height,
                }}
            >
                <CardMedia
                    sx={{
                        marginRight: '.4rem',
                        width: '28px',
                        height: '28px',
                        color: '#FFFFFF',
                    }}
                    image={props.image}
                    title="Play Store"
                />

                <Typography
                    variant="body1"
                    sx={{
                       
                        minWidth: "100px",
                        color: props.color,
                        fontSize: {
                            xs: '.9rem',
                        },
                    }}
                >
                    {props.description}
                    <br />
                    <Typography
                        sx={{
                            fontSize: {
                                xs: '1rem',
                            },
                        }}
                        variant="h5"
                        component="span"
                    >
                        <b>{props.title}</b>
                    </Typography>
                </Typography>
            </Card>
        </Box>
    );
}
