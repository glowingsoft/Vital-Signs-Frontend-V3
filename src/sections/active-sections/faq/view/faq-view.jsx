import { Button, Card } from '@mui/material';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { LoadingScreen } from 'src/components/loading-screen';
import { useBoolean } from 'src/hooks/use-boolean';
import { useGetAllHomeFaqsQuery } from 'src/store/Reducer/faqs-api';
import AddFaqForm from '../add-faq-modal';
import FaqsList from '../faqs-list';


export default function DashboardFaqView() {

  const quickOpen = useBoolean();

  const { data, isLoading } = useGetAllHomeFaqsQuery({ pageno: 1 });


  return (
    <>
      {isLoading ? (
        <LoadingScreen />
      ) : (
        <Container
          sx={{
            pb: 2,
            position: 'relative',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
            }}
          >
            <Typography
              variant="h3"
              sx={{
                my: { xs: 2, md: 1 },
              }}
            >
              Frequently Asked Questions
            </Typography>

            <Button
              variant="contained"
              color="primary"
              onClick={quickOpen.onTrue}
              sx={{ px: 2.5, py: 1 }}
            >
              Add FAQ
            </Button>
          </Box>

          <Card>
            {!data && <Typography p={3}>Sorry, No FAQs available.</Typography>}

            <Box gap={1}>
              <FaqsList allFaqs={data || []} />
            </Box>
          </Card>
        </Container>
      )}

      <AddFaqForm open={quickOpen.value} onClose={quickOpen.onFalse} />
    </>
  );
}
