import * as Yup from 'yup';
import { useState } from 'react';
import { useFormik } from 'formik';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import FormHelperText from '@mui/material/FormHelperText';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import Grid from '@mui/material/Grid';

import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';

import { RouterLink } from 'src/ui/components/router-link';
import { Seo } from 'src/ui/components/seo';
import { GeneralInfoDialog } from 'src/ui/components/general-info-dialog';
import { BasicQuestionAnswerDialog } from 'src/ui/components/basic-question-answer-dialog';
import { useMounted } from 'src/ui/hooks/use-mounted';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { useRouter } from 'src/ui/hooks/use-router';
import { useSearchParams } from 'src/ui/hooks/use-search-params';
import { Layout as AuthLayout } from 'src/ui/layouts/auth/classic-layout';
import { paths } from 'src/paths';
import { DevelopmentConstants } from 'src/constants';
import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';

const initialValues = {
  accountType: 'admin',
  username: '',
  password: '',
  submit: null,
};

// Do not use the .required() method for this validation schema because then it causes
// issues when clicking the "Sign Up" link on the page.
let validationSchema = Yup.object({
  username: Yup.string().label('Username').max(50),
  password: Yup.string().label('Password').max(50),
});

const Page = () => {
  const [configShouldShowBasicQuestionAnswerDialog, setConfigShouldShowBasicQuestionAnswerDialog] =
    useState(false);
  const [configGeneralInfoDialogMessage, setConfigGeneralInfoDialogMessage] = useState();
  const [statusIsLoggingIn, setStatusIsLoggingIn] = useState(false);
  const [componentValueAccountTypeRadioButtonValue, setComponentValueAccountTypeRadioButtonValue] =
    useState('admin');
  const isMounted = useMounted();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers) => {
      let userNameFrmtd =
        typeof values.username === 'undefined' ? undefined : values.username.trim();
      let userPasswordFrmtd =
        typeof values.password === 'undefined' ? undefined : values.password.trim();

      if (userNameFrmtd === '' || userPasswordFrmtd === '') {
        setConfigGeneralInfoDialogMessage('Please enter a username and password.');
        return;
      }

      setStatusIsLoggingIn(true);
      await EjfApi.makeLogInRequestAsync(
        userNameFrmtd,
        userPasswordFrmtd,
        componentValueAccountTypeRadioButtonValue,
        (success, responseBodyJson, userMessage) => {
          if (success && typeof responseBodyJson !== 'undefined') {
            if (isMounted()) {
              // Note: Use router.replace(<url>) when needing to replace the current page.
              router.push(returnTo || paths.dashboard.index);
            }
          } else {
            setStatusIsLoggingIn(false);

            if (isMounted()) {
              helpers.setStatus({ success: false });
              helpers.setErrors({ submit: userMessage });
              helpers.setSubmitting(false);
            }
          }
        }
      );
    },
  });

  usePageView();

  if (
    typeof ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user !==
    'undefined'
  ) {
    return router.push(paths.dashboard.index);
  }

  let value;

  return (
    <>
      <Seo title="Login" />
      <div>
        {typeof configGeneralInfoDialogMessage !== 'undefined' && (
          <GeneralInfoDialog
            message={configGeneralInfoDialogMessage}
            handleClose={() => {
              router.push(paths.dashboard.jobs.index);
              setConfigGeneralInfoDialogMessage(undefined);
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
          <CardHeader
            subheader={
              <Typography
                color="text.secondary"
                variant="body2"
              >
                Log in to your easyJOBFILL admin account
              </Typography>
            }
            sx={{
              pb: 0,
              marginTop: '4px',
            }}
            title="Admin Log in"
          />
          <div style={{ height: '12px' }} />
          <CardContent
            sx={{
              marginTop: '-10px',
              pb: 0,
            }}
          >
            <form
              noValidate
              onSubmit={formik.handleSubmit}
            >
              <Stack spacing={3}>
                <TextField
                  autoFocus
                  error={!!(formik.touched.username && formik.errors.username)}
                  fullWidth
                  helperText={formik.touched.username && formik.errors.username}
                  label="Username"
                  name="username"
                  onBlur={formik.handleBlur}
                  onChange={(e) => {
                    formik.setErrors({});
                    setStatusIsLoggingIn(false);
                    formik.handleChange(e);
                  }}
                  type="username"
                  value={formik.values.username}
                />
                <TextField
                  error={!!(formik.touched.password && formik.errors.password)}
                  fullWidth
                  helperText={formik.touched.password && formik.errors.password}
                  label="Password"
                  name="password"
                  onBlur={formik.handleBlur}
                  onChange={(e) => {
                    formik.setErrors({});
                    setStatusIsLoggingIn(false);
                    formik.handleChange(e);
                  }}
                  type="password"
                  value={formik.values.password}
                />
              </Stack>
              {formik.errors.submit && (
                <FormHelperText
                  error
                  sx={{ mt: 3 }}
                >
                  {formik.errors.submit}
                </FormHelperText>
              )}
              <div style={{ height: '36px' }} />
              <Button
                disabled={formik.isSubmitting || statusIsLoggingIn}
                fullWidth
                size="large"
                sx={{
                  mt: 2,
                }}
                type="submit"
                variant="contained"
              >
                Log In
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

Page.getLayout = (page) => <AuthLayout>{page}</AuthLayout>;

export default Page;
