import * as Yup from 'yup';
import { useState } from 'react';
import { useFormik } from 'formik';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import FormHelperText from '@mui/material/FormHelperText';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReduxStore from 'src/database/new/redux-store';
import { paths } from 'src/paths';
import { RouterLink } from 'src/ui/components/router-link';
import { Seo } from 'src/ui/components/seo';
import { GeneralInfoDialog } from 'src/ui/components/general-info-dialog';
import { useMounted } from 'src/ui/hooks/use-mounted';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { useRouter } from 'src/ui/hooks/use-router';
import { useSearchParams } from 'src/ui/hooks/use-search-params';
import Alert from '@mui/material/Alert';
import { Layout as AuthLayout } from 'src/ui/layouts/auth/classic-layout';
import { RestApiConstants } from 'src/rest-api/new';

const initialValues = {
  accountType: 'employee',
  username: '',
  password: '',
  submit: null,
};

// Do not use .required() — would block the "Sign Up" link interaction.
const validationSchema = Yup.object({
  username: Yup.string().label('Username').max(50),
  password: Yup.string().label('Password').max(50),
});

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const sessionExpired = searchParams.get('expired') === '1';
  const urlQueryParamUserName = searchParams.get('username') || undefined;
  const [configGeneralInfoDialogMessage, setConfigGeneralInfoDialogMessage] = useState();
  const [statusIsLoggingIn, setStatusIsLoggingIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldValueAccountTypeRadioButtonValue, setFieldValueAccountTypeRadioButtonValue] =
    useState('employee');

  if (typeof urlQueryParamUserName !== 'undefined') {
    initialValues.username = urlQueryParamUserName.trim();
  }

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers) => {
      const userNameFrmtd =
        typeof values.username === 'undefined' ? undefined : values.username.trim();
      const userPasswordFrmtd =
        typeof values.password === 'undefined' ? undefined : values.password.trim();

      if (userNameFrmtd === '' || userPasswordFrmtd === '') {
        setConfigGeneralInfoDialogMessage('Please enter a username and password.');
        return;
      }

      let accountTypeFrmtd = fieldValueAccountTypeRadioButtonValue;
      if (accountTypeFrmtd === 'searchFirm') {
        accountTypeFrmtd = 'search_firm';
      }
      setStatusIsLoggingIn(true);
      await EjfApi.makeLogInRequestAsync(
        userNameFrmtd,
        userPasswordFrmtd,
        accountTypeFrmtd,
        (success, responseBodyJson, userMessage) => {
          if (success && typeof responseBodyJson !== 'undefined') {
            if (isMounted()) {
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

  const handleAccountTypeChange = (_event, value) => {
    if (value === null) return; // ToggleButtonGroup deselect guard
    formik.setErrors({});
    setStatusIsLoggingIn(false);
    setFieldValueAccountTypeRadioButtonValue(value);
  };

  return (
    <>
      <Seo title="Log in" />
      {typeof configGeneralInfoDialogMessage !== 'undefined' && (
        <GeneralInfoDialog
          message={configGeneralInfoDialogMessage}
          handleClose={() => {
            router.push(paths.dashboard.jobs.index);
            setConfigGeneralInfoDialogMessage(undefined);
          }}
        />
      )}
      <Card
        elevation={0}
        sx={{
          borderRadius: 3,
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.18)',
        }}
      >
        <CardContent sx={{ p: { xs: 3, md: 5 } }}>
          <Stack spacing={4}>
            <Stack spacing={1}>
              <Typography
                variant="h4"
                sx={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: 700,
                  color: 'text.primary',
                }}
              >
                Welcome back
              </Typography>
              <Typography
                color="text.secondary"
                variant="body2"
              >
                Log in to your easyJOBFILL account.
              </Typography>
            </Stack>
            {sessionExpired && (
              <Alert severity="info">
                Your session expired, so you were logged out. Please log in again.
              </Alert>
            )}

            <Stack spacing={1.25}>
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', fontWeight: 600, letterSpacing: 0.5 }}
              >
                I'M LOGGING IN AS
              </Typography>
              <ToggleButtonGroup
                value={fieldValueAccountTypeRadioButtonValue}
                exclusive
                onChange={handleAccountTypeChange}
                aria-label="account type"
                fullWidth
                size="small"
                sx={{
                  '& .MuiToggleButton-root': {
                    textTransform: 'none',
                    fontWeight: 500,
                    py: 1,
                  },
                  '& .MuiToggleButton-root.Mui-selected': {
                    backgroundColor: 'primary.alpha8',
                    color: 'primary.main',
                    borderColor: 'primary.main',
                    fontWeight: 600,
                  },
                }}
              >
                <ToggleButton value="employee">Employer</ToggleButton>
                <ToggleButton value="recruiter">Recruiter</ToggleButton>
                <ToggleButton value="searchFirm">Search Firm</ToggleButton>
              </ToggleButtonGroup>
            </Stack>

            <form
              noValidate
              onSubmit={formik.handleSubmit}
            >
              <Stack spacing={2.5}>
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
                  type={showPassword ? 'text' : 'password'}
                  value={formik.values.password}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <Stack
                  direction="row"
                  justifyContent="flex-end"
                >
                  <Link
                    component={RouterLink}
                    href={paths.auth.forgotPassword + '?username=' + formik.values.username}
                    underline="hover"
                    variant="subtitle2"
                  >
                    Forgot password?
                  </Link>
                </Stack>
                {formik.errors.submit && (
                  <FormHelperText error>{formik.errors.submit}</FormHelperText>
                )}
                <Button
                  fullWidth
                  size="large"
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={statusIsLoggingIn || formik.isSubmitting}
                  sx={{ fontWeight: 600, py: 1.5 }}
                >
                  {statusIsLoggingIn ? 'Logging in…' : 'Log in'}
                </Button>
              </Stack>
            </form>

            <Stack spacing={2}>
              <Typography
                color="text.secondary"
                variant="body2"
                sx={{ textAlign: 'center' }}
              >
                Don&apos;t have an account?{' '}
                <Link
                  component={RouterLink}
                  href={`${paths.auth.register}?accountType=recruiter`}
                  underline="hover"
                  variant="subtitle2"
                >
                  Sign up
                </Link>
              </Typography>
              <Typography
                color="text.secondary"
                variant="caption"
                sx={{ textAlign: 'center', display: 'block' }}
              >
                By logging in, you agree to easyJOBFILL&apos;s{' '}
                <Link
                  component={RouterLink}
                  href={paths.privacyPolicy.index}
                  underline="hover"
                  variant="caption"
                  sx={{ fontWeight: 600 }}
                >
                  Privacy Policy
                </Link>
                .
              </Typography>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Stack
        direction="row"
        spacing={2}
        justifyContent="center"
        alignItems="center"
        sx={{ mt: 4 }}
      >
        <Link
          href="https://apps.apple.com/app/easyjobfill/id6502249525"
          rel="noopener noreferrer"
          target="_blank"
          sx={{ display: 'inline-block', height: 36 }}
        >
          <Box
            alt="Download on the App Store"
            component="img"
            src="/assets/images/ios-app-store-button.png"
            sx={{ height: 36, width: 'auto' }}
          />
        </Link>
        <Link
          href="https://play.google.com/store/apps/details?id=com.easyjobfill.app"
          rel="noopener noreferrer"
          target="_blank"
          sx={{ display: 'inline-block', height: 36 }}
        >
          <Box
            alt="Get it on Google Play"
            component="img"
            src="/assets/images/google-play-button-black.png"
            sx={{ height: 36, width: 'auto' }}
          />
        </Link>
      </Stack>
    </>
  );
};

Page.getLayout = (page) => <AuthLayout>{page}</AuthLayout>;

export default Page;
