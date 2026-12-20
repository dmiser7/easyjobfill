import { useState } from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import Mail01Icon from '@untitled-ui/icons-react/build/esm/Mail01';
import Phone01Icon from '@untitled-ui/icons-react/build/esm/Phone01';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import { Seo } from 'src/ui/components/seo';
import { GeneralInfoDialog } from 'src/ui/components/general-info-dialog';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { useRouter } from 'src/ui/hooks/use-router';
import { Layout as DashboardLayout } from 'src/ui/layouts/dashboard';

const Page = () => {
  const router = useRouter();
  const [statusIsSendingMessage, setStatusIsSendingMessage] = useState(false);
  const [configGeneralInfoDialogMessage, setConfigGeneralInfoDialogMessage] = useState();
  const [fieldValueUserFullName, setFieldValueUserFullName] = useState('');
  const [fieldValueUserEmailAddress, setFieldValueUserEmailAddress] = useState('');
  const [fieldValueUserMessage, setFieldValueUserMessage] = useState('');

  usePageView();

  const formik = useFormik({
    initialValues: {
      userFullName: '',
      userEmailAddress: '',
      userMessage: '',
    },
    validationSchema: Yup.object({
      userFullName: Yup.string().label('Name').min(5).max(255).required('Name is required'),
      userEmailAddress: Yup.string()
        .label('Email')
        .email('Must be a valid email')
        .max(255)
        .required('Email is required'),
      userMessage: Yup.string().label('Message').min(10).max(600).required('Message is required'),
    }),
    onSubmit: async (values, helpers) => {
      if (Object.keys(formik.errors).length > 0) {
        return;
      }

      const requestJsonObje = {
        userFullName: fieldValueUserFullName,
        userEmailAddress: fieldValueUserEmailAddress,
        userMessage: fieldValueUserMessage,
      };
      setStatusIsSendingMessage(true);
      EjfApi.makeContactUsSendSupportMessageRequestAsync(
        requestJsonObje,
        async (success, responseBodyJson, userMessage) => {
          if (success) {
            setConfigGeneralInfoDialogMessage('Message sent successfully.');
            helpers.setStatus({ success: true });
            helpers.setSubmitting(false);
          } else {
            setStatusIsSendingMessage(false);
            setConfigGeneralInfoDialogMessage('Failed to send message: ' + userMessage);
          }
        }
      );
    },
  });

  return (
    <>
      <Seo title="Dashboard: Support / Help" />
      {typeof configGeneralInfoDialogMessage !== 'undefined' && (
        <GeneralInfoDialog
          message={configGeneralInfoDialogMessage}
          handleClose={() => {
            const wasSuccess = configGeneralInfoDialogMessage.includes('sent successfully');
            setConfigGeneralInfoDialogMessage(undefined);
            if (wasSuccess) {
              setFieldValueUserFullName('');
              setFieldValueUserEmailAddress('');
              setFieldValueUserMessage('');
              formik.resetForm();
              setStatusIsSendingMessage(false);
            }
          }}
        />
      )}
      <Box
        component="main"
        sx={{ flexGrow: 1, py: 8 }}
      >
        <Container maxWidth="lg">
          <Stack spacing={4}>
            <Stack spacing={1}>
              <Typography variant="h4">Support / Help</Typography>
              <Typography
                color="text.secondary"
                variant="body2"
              >
                Have a question or need help? Send us a message — we typically reply within
                one business day.
              </Typography>
            </Stack>

            <Grid
              container
              spacing={3}
            >
              <Grid
                xs={12}
                md={8}
              >
                <Card>
                  <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                    <form onSubmit={formik.handleSubmit}>
                      <Stack spacing={3}>
                        <TextField
                          label="Your name"
                          name="userFullName"
                          error={!!(formik.submitCount > 0 && formik.errors.userFullName)}
                          fullWidth
                          helperText={formik.submitCount > 0 && formik.errors.userFullName}
                          onBlur={formik.handleBlur}
                          onChange={(event) => {
                            const valueFrmtd = event.target.value.replace(/\s{2,}/g, ' ');
                            setFieldValueUserFullName(valueFrmtd);
                            formik.setFieldValue('userFullName', valueFrmtd);
                            setStatusIsSendingMessage(false);
                          }}
                          required
                          value={fieldValueUserFullName}
                        />
                        <TextField
                          label="Your email"
                          name="userEmailAddress"
                          type="email"
                          error={!!(formik.submitCount > 0 && formik.errors.userEmailAddress)}
                          fullWidth
                          helperText={formik.submitCount > 0 && formik.errors.userEmailAddress}
                          onBlur={formik.handleBlur}
                          onChange={(event) => {
                            const valueFrmtd = event.target.value.replace(/\s{2,}/g, ' ').trim();
                            setFieldValueUserEmailAddress(valueFrmtd);
                            formik.setFieldValue('userEmailAddress', valueFrmtd);
                            setStatusIsSendingMessage(false);
                          }}
                          required
                          value={fieldValueUserEmailAddress}
                        />
                        <TextField
                          label="Message"
                          name="userMessage"
                          multiline
                          rows={6}
                          error={!!(formik.submitCount > 0 && formik.errors.userMessage)}
                          fullWidth
                          helperText={
                            (formik.submitCount > 0 && formik.errors.userMessage) ||
                            'Up to 600 characters'
                          }
                          onBlur={formik.handleBlur}
                          onChange={(event) => {
                            setFieldValueUserMessage(event.target.value);
                            formik.setFieldValue('userMessage', event.target.value);
                            setStatusIsSendingMessage(false);
                          }}
                          required
                          value={fieldValueUserMessage}
                        />
                        <Stack
                          direction="row"
                          justifyContent="flex-end"
                        >
                          <Button
                            disabled={
                              formik.isSubmitting ||
                              statusIsSendingMessage
                            }
                            type="submit"
                            variant="contained"
                            color="primary"
                            sx={{ fontWeight: 600, py: 1.25, px: 3 }}
                          >
                            {statusIsSendingMessage ? 'Sending…' : 'Send message'}
                          </Button>
                        </Stack>
                      </Stack>
                    </form>
                  </CardContent>
                </Card>
              </Grid>

              <Grid
                xs={12}
                md={4}
              >
                <Card>
                  <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                    <Stack spacing={3}>
                      <Stack spacing={0.5}>
                        <Typography
                          variant="overline"
                          sx={{ color: 'text.secondary', fontWeight: 700, letterSpacing: 0.5 }}
                        >
                          OTHER WAYS TO REACH US
                        </Typography>
                      </Stack>
                      <Stack spacing={2}>
                        <Stack
                          direction="row"
                          spacing={2}
                          alignItems="flex-start"
                        >
                          <Box
                            sx={{
                              flexShrink: 0,
                              width: 40,
                              height: 40,
                              borderRadius: 1.5,
                              backgroundColor: 'primary.alpha8',
                              color: 'primary.main',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <SvgIcon fontSize="small">
                              <Mail01Icon />
                            </SvgIcon>
                          </Box>
                          <Stack spacing={0.25}>
                            <Typography
                              variant="caption"
                              sx={{ color: 'text.secondary' }}
                            >
                              Email
                            </Typography>
                            <Link
                              href="mailto:support@easyjobfill.com"
                              underline="hover"
                              variant="subtitle2"
                              sx={{ color: 'text.primary' }}
                            >
                              support@easyjobfill.com
                            </Link>
                          </Stack>
                        </Stack>
                        <Stack
                          direction="row"
                          spacing={2}
                          alignItems="flex-start"
                        >
                          <Box
                            sx={{
                              flexShrink: 0,
                              width: 40,
                              height: 40,
                              borderRadius: 1.5,
                              backgroundColor: 'accent.alpha12',
                              color: 'accent.dark',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <SvgIcon fontSize="small">
                              <Phone01Icon />
                            </SvgIcon>
                          </Box>
                          <Stack spacing={0.25}>
                            <Typography
                              variant="caption"
                              sx={{ color: 'text.secondary' }}
                            >
                              Phone
                            </Typography>
                            <Link
                              href="tel:+12602962821"
                              underline="hover"
                              variant="subtitle2"
                              sx={{ color: 'text.primary' }}
                            >
                              +1 (260) 296 2821
                            </Link>
                          </Stack>
                        </Stack>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Stack>
        </Container>
      </Box>
    </>
  );
};

Page.getLayout = (page) => <DashboardLayout>{page}</DashboardLayout>;

export default Page;
