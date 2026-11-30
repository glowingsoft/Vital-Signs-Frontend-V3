import React, { useState } from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Container,
  CircularProgress,
  Box,
} from '@mui/material';
import { MotionViewport, varFade } from 'src/components/animate';
import { m } from 'framer-motion';
import {Iconify} from 'src/components/iconify';
import { useGetAllHomeFaqsQuery } from 'src/store/Reducer/faqs-api';

const HomeFaq = () => {

  const [expanded, setExpanded] = useState(null);

  const { data, isLoading } = useGetAllHomeFaqsQuery({ pageno: 1 });



  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : null);
  };

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }
  return (
    <section id="faqs">
      <Container component={MotionViewport} maxWidth="md" sx={{ my: 4 }} >
        <m.div variants={varFade().inUp}>
          <Typography
            gutterBottom
            textAlign="center"
            variant="h2"
            sx={{
              fontWeight: 900,
              '& span': {
                textShadow: (theme) => `1px 1px 4px ${theme.palette.primary.main}`,
                color: (theme) => theme.palette.primary.main,
              },
            }}
          >
            Frequently Asked <span> Questions </span>
          </Typography>
          <Typography
            variant="body1"
            sx={{ marginBottom: 4, textAlign: 'center', mt: 5 }}
            gutterBottom
          >
            Everything you need to know about Vital Signs and more.
          </Typography>
          <Box mt={5}>
            {data?.map((faq, index) => (
              <Accordion
                key={index}
                expanded={expanded === index}
                onChange={handleChange(index)}
                sx={{ boxShadow: 'none', py: '4px' }}
              >
                <AccordionSummary
                  sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography
                    variant="body1"
                    sx={{
                      fontWeight: { xs: '500', md: 'bold' },
                      fontSize: { xs: '14px', md: '16px' },
                    }}
                  >
                    {faq.question}
                  </Typography>
                  <Typography
                    fontWeight="bold"
                    sx={{ ml: 'auto', color: 'primary.main', fontSize: '20px' }}
                  >
                    {expanded === index ? (
                      <Iconify icon="line-md:minus" />
                    ) : (
                      <Iconify icon="ic:outline-plus" />
                    )}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography
                    sx={{ fontWeight: { xs: '500' }, fontSize: { xs: '14px', md: '16px' } }}
                  >
                    {faq.answer}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        </m.div>
      </Container>
    </section>
  );
};
export default HomeFaq;

