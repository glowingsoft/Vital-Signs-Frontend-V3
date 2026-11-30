import { LoadingButton } from '@mui/lab';
import { Grid, IconButton, Tooltip } from '@mui/material';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { Iconify } from 'src/components/iconify';
import { useBoolean } from 'src/hooks/use-boolean';
import { useDeleteFaqMutation } from 'src/store/Reducer/faqs-api';
import EditFaqForm from './edit-faq-modal';
import { toast } from 'src/components/snackbar';

export default function FaqsList({ allFaqs }) {


  const quickEdit = useBoolean();

  const confirm = useBoolean();

  const [selectedFaq, setSelectedFaq] = useState(null);

  const [selectedDeleteFaq, setSelectedDeleteFaq] = useState(null);

  const [deleteFaq, { isLoading: isDeleting }] = useDeleteFaqMutation();

  const handleEdit = (faq) => {
    setSelectedFaq(faq);
    quickEdit.onTrue();
  };

  const openDeleteModal = (faqId) => {
    setSelectedDeleteFaq(faqId);
    confirm.onTrue();
  };

  const handleDelete = async (_id) => {
    try {
      const response = await deleteFaq({ id: _id });

      // Handle success
      if (!response?.error) {
        toast.success('Faq deleted successfully')
        confirm.onFalse();
      }
    } catch (error) {
      console.error('Error deleting menu item:', error);
    }
  };

  return (
    <>
      {allFaqs?.map((faq, idx) => (
        <Accordion key={idx}>
          <AccordionSummary expandIcon={<Iconify icon="eva:arrow-ios-downward-fill" />}>
            <Typography
              variant="subtitle1"
              sx={{
                py: 1,
                pr: 2,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                textTransform: 'capitalize',
              }}
            >
              {faq.question}
            </Typography>
          </AccordionSummary>
          <AccordionDetails
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={11}>
                <Typography>{faq.answer}</Typography>
              </Grid>
              <Grid item xs={12} md={1}>
                <Tooltip title="Edit" placement='top' arrow>
                  <IconButton color="default" onClick={() => handleEdit(faq)}>
                    <Iconify icon="solar:pen-bold" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete" placement='top' arrow>
                  <IconButton color="error" onClick={() => openDeleteModal(faq?._id)}>
                    <Iconify icon="solar:trash-bin-trash-bold" />
                  </IconButton>
                </Tooltip>
              </Grid>
            </Grid>
          </AccordionDetails>
        </Accordion>
      ))}

      <EditFaqForm row={selectedFaq} open={quickEdit.value} onClose={quickEdit.onFalse} />

      <ConfirmDialog
        open={confirm.value}
        onClose={confirm.onFalse}
        title="Confirm Delete"
        content="Are you sure you want to delete this faq?"
        action={
          <LoadingButton
            variant="contained"
            color="error"
            loading={isDeleting}
            onClick={() => {
              handleDelete(selectedDeleteFaq);

            }}
          >
            Delete
          </LoadingButton>
        }
      />
    </>
  );
}
