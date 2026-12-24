import { useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Seo } from 'src/ui/components/seo';
import { Layout as DashboardLayout } from 'src/ui/layouts/dashboard';
import { InterviewNotesForm } from 'src/ui/sections/dashboard/interview-notes/interview-notes-form';

const Page = () => {
  // A new key gives a completely blank template every time the page is opened.
  const [formKey] = useState(() => Date.now());

  return (
    <>
      <Seo title="Dashboard: Interview Notes" />
      <Box
        component="main"
        sx={{ flexGrow: 1, py: 8 }}
      >
        <Container maxWidth="xl">
          <Stack spacing={3}>
            <Stack spacing={1}>
              <Typography variant="h4">Interview Notes</Typography>
              <Typography color="text.secondary">
                Fill in your notes from the candidate interview, then save them as a PDF or Word
                file. The template clears itself afterwards, ready for the next candidate.
              </Typography>
            </Stack>
            <Card>
              <CardContent>
                <InterviewNotesForm key={formKey} />
              </CardContent>
            </Card>
          </Stack>
        </Container>
      </Box>
    </>
  );
};

Page.getLayout = (page) => <DashboardLayout>{page}</DashboardLayout>;

export default Page;
