import { useState } from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import toast from 'react-hot-toast';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Checkbox from '@mui/material/Checkbox';
import FormHelperText from '@mui/material/FormHelperText';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReduxStore from 'src/database/new/redux-store';
import { RouterLink } from 'src/ui/components/router-link';
import { Seo } from 'src/ui/components/seo';
import { GeneralInfoDialog } from 'src/ui/components/general-info-dialog';
import { useMounted } from 'src/ui/hooks/use-mounted';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { useRouter } from 'src/ui/hooks/use-router';
import { useSearchParams } from 'src/ui/hooks/use-search-params';
import { Layout as ClassicLayout } from 'src/ui/layouts/auth/classic-layout';
import { paths } from 'src/paths';

const Page = () => {
  const router = useRouter();
  const [statusIsSendingMessage, setStatusIsSendingMessage] = useState(false);
  const [configGeneralInfoDialogMessage, setConfigGeneralInfoDialogMessage] = useState();
  const [fieldValueUserFullName, setFieldValueUserFullName] = useState();
  const [fieldValueUserEmailAddress, setFieldValueUserEmailAddress] = useState();
  const [fieldValueUserMessage, setFieldValueUserMessage] = useState();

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

      let requestJsonObje = {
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

            try {
              await wait(500);
              helpers.setStatus({ success: true });
              helpers.setSubmitting(false);
              //toast.success('Message sent successfully.');
            } catch (err) {
              //toast.error('Failed to send message.');
              helpers.setStatus({ success: false });
              helpers.setErrors({ submit: err.message });
              helpers.setSubmitting(false);
            }
          } else {
            setConfigGeneralInfoDialogMessage('Failed to send message: ' + userMessage);
          }
        }
      );
    },
  });

  return (
    <form onSubmit={formik.handleSubmit}>
      <Seo title="Contact Us" />
      <div>
        {typeof configGeneralInfoDialogMessage !== 'undefined' && (
          <GeneralInfoDialog
            message={configGeneralInfoDialogMessage}
            handleClose={() => {
              setConfigGeneralInfoDialogMessage(undefined);
              if (configGeneralInfoDialogMessage.includes('sent successfully')) {
                router.push(paths.auth.login);
              }
            }}
          />
        )}
        <Card elevation={16}>
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center"
          >
            <Box
              alt="logo"
              component="img"
              src="/assets/images/easyjobfill-text-and-slogan-dark.png"
              sx={{
                height: 50,
                maxWidth: '100%',
                width: 200,
                marginTop: '12px',
              }}
            />
          </Stack>
          <div style={{ height: '10px' }} />
          <CardContent>
            <Typography
              color="text.primary"
              variant="h4"
            >
              Contact Us
            </Typography>
            <div style={{ height: '28px' }} />
            <TextField
              label="Your Name"
              name="userFullName"
              error={!!(formik.touched.userFullName && formik.errors.userFullName)}
              fullWidth
              helperText={formik.touched.userFullName && formik.errors.userFullName}
              onBlur={formik.handleBlur}
              onChange={(event) => {
                let valueFrmtd = event.target.value.replace(/\s{2,}/g, ' ');
                setFieldValueUserFullName(valueFrmtd);
                formik.setFieldValue('userFullName', valueFrmtd);
                setStatusIsSendingMessage(false);
              }}
              required
              value={fieldValueUserFullName}
            />
            <div style={{ height: '28px' }} />
            <TextField
              label="Your Email"
              name="userEmailAddress"
              error={!!(formik.touched.userEmailAddress && formik.errors.userEmailAddress)}
              fullWidth
              helperText={formik.touched.userEmailAddress && formik.errors.userEmailAddress}
              onBlur={formik.handleBlur}
              onChange={(event) => {
                let valueFrmtd = event.target.value.replace(/\s{2,}/g, ' ').trim();
                setFieldValueUserEmailAddress(valueFrmtd);
                formik.setFieldValue('userEmailAddress', valueFrmtd);
                setStatusIsSendingMessage(false);
              }}
              required
              value={fieldValueUserEmailAddress}
            />
            <div style={{ height: '28px' }} />
            <TextField
              label="Message"
              name="userMessage"
              multiline
              error={!!(formik.touched.userMessage && formik.errors.userMessage)}
              fullWidth
              helperText={formik.touched.userMessage && formik.errors.userMessage}
              onBlur={formik.handleBlur}
              onChange={(event) => {
                let valueFrmtd = event.target.value;
                setFieldValueUserMessage(valueFrmtd);
                formik.setFieldValue('userMessage', valueFrmtd);
                setStatusIsSendingMessage(false);
              }}
              required
              value={fieldValueUserMessage}
            />
            <div style={{ height: '36px' }} />
            <Stack
              direction={{
                xs: 'column',
                sm: 'row',
              }}
              flexWrap="wrap"
              spacing={0}
              sx={{ justifyContent: 'flex-end' }}
            >
              <Button
                disabled={
                  formik.isSubmitting ||
                  Object.keys(formik.errors).length > 0 ||
                  statusIsSendingMessage
                }
                type="submit"
                variant="contained"
              >
                Send Message
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </div>
    </form>
  );
};

Page.getLayout = (page) => <ClassicLayout>{page}</ClassicLayout>;

export default Page;
