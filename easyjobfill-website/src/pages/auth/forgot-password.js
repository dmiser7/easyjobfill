import { useRef, useState } from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Link from '@mui/material/Link';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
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
import { Layout as AuthLayout } from 'src/ui/layouts/auth/classic-layout';
import { paths } from 'src/paths';
import { RestApiConstants } from 'src/rest-api/new';

const initialValues = {
  submit: null,
};

const validationSchema = Yup.object({
  usernameOrEmailAddress: Yup.string()
    .label('Username or email')
    .min(3)
    .max(100)
    .matches(/^(.+)$/, 'Username or email is invalid')
    .required('Username or email is required'),
  verificationCode: Yup.string()
    .label('Verification code')
    .min(6)
    .max(6)
    .matches(/^([0-9]+)$/, 'Verification code is invalid')
    .required('Verification code is required'),
  newPassword: Yup.string()
    .label('New password')
    .min(8)
    .max(40)
    .matches(/^([a-zA-Z0-9\!\@\#\$\%\^\&\*\(\)\_\-\;\:]+)$/, 'New password is invalid')
    .required('New password is required'),
  confirmPassword: Yup.string()
    .label('Confirm password')
    .min(8)
    .max(40)
    .matches(/^([a-zA-Z0-9\!\@\#\$\%\^\&\*\(\)\_\-\;\:]+)$/, 'Confirm password is invalid')
    .required('Confirm password is required'),
});

const STEPS = ['Identify', 'Verify', 'Reset password'];

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const searchParams = useSearchParams();
  const _urlQueryParamUserName = searchParams.get('username') || undefined;
  const [urlQueryParamUserName] = useState(_urlQueryParamUserName);
  const [configGeneralInfoDialogMessage, setConfigGeneralInfoDialogMessage] = useState();
  const [statusIsMakingRequest, setStatusIsMakingRequest] = useState(false);
  const [statusDidRequestNewVerificationCode, setStatusDidRequestNewVerificationCode] =
    useState(false);
  const [statusDidVerifyNewVerificationCode, setStatusDidVerifyNewVerificationCode] =
    useState(false);
  const refConfirmPasswordTextField = useRef();
  const [fieldValueUserNameOrEmailAddress, setFieldValueUserNameOrEmailAddress] = useState(
    typeof _urlQueryParamUserName !== 'undefined' ? _urlQueryParamUserName : undefined
  );
  const [fieldValueVerificationCode, setFieldValueVerificationCode] = useState();
  const [fieldValueNewPassword, setFieldValueNewPassword] = useState();
  const [fieldValueConfirmNewPassword, setFieldValueConfirmNewPassword] = useState();
  const [fieldValueAccountTypeRadioButtonValue, setFieldValueAccountTypeRadioButtonValue] =
    useState('employee');
  const [componentValueUserSavedEmailAddress, setComponentValueUserSavedEmailAddress] = useState();

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async () => {},
  });

  usePageView();

  if (
    typeof ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user !==
    'undefined'
  ) {
    return router.push(paths.dashboard.index);
  }

  let activeStep = 0;
  if (statusDidRequestNewVerificationCode) activeStep = 1;
  if (statusDidVerifyNewVerificationCode) activeStep = 2;

  let buttonText;
  if (!statusDidRequestNewVerificationCode) {
    buttonText = 'Send verification code';
  } else if (!statusDidVerifyNewVerificationCode) {
    buttonText = 'Verify code';
  } else {
    buttonText = 'Update password';
  }

  const handleAccountTypeChange = (_event, value) => {
    if (value === null) return;
    setFieldValueAccountTypeRadioButtonValue(value);
  };

  const handleSubmit = () => {
    if (!statusDidRequestNewVerificationCode) {
      if (
        typeof fieldValueUserNameOrEmailAddress === 'undefined' ||
        fieldValueUserNameOrEmailAddress === ''
      ) {
        setConfigGeneralInfoDialogMessage('Please enter your username or email address.');
        return;
      }

      setStatusIsMakingRequest(true);
      EjfApi.makeRequestEmailAddressVerificationCodeRequestAsync(
        fieldValueUserNameOrEmailAddress.trim(),
        fieldValueAccountTypeRadioButtonValue,
        (success, responseBodyJson, userMessage) => {
          setStatusIsMakingRequest(false);
          if (success) {
            setComponentValueUserSavedEmailAddress(responseBodyJson.emailAddress);
            setStatusDidRequestNewVerificationCode(true);
          } else {
            setConfigGeneralInfoDialogMessage('Failed to send verification code: ' + userMessage);
          }
        }
      );
    } else if (!statusDidVerifyNewVerificationCode) {
      if (
        typeof fieldValueVerificationCode === 'undefined' ||
        fieldValueVerificationCode === ''
      ) {
        setConfigGeneralInfoDialogMessage('Please enter the verification code.');
        return;
      } else if (!/^([0-9]{6})$/.test(fieldValueVerificationCode)) {
        setConfigGeneralInfoDialogMessage('Verification code invalid.');
        return;
      }

      setStatusIsMakingRequest(true);
      EjfApi.makeVerifyEmailAddressVerificationCodeRequestAsync(
        componentValueUserSavedEmailAddress,
        fieldValueVerificationCode.trim(),
        (success, responseBodyJson, userMessage) => {
          setStatusIsMakingRequest(false);
          if (success) {
            if (responseBodyJson.values[0] === 'true') {
              setStatusDidVerifyNewVerificationCode(true);
              setTimeout(() => {
                if (refConfirmPasswordTextField.current) {
                  refConfirmPasswordTextField.current.value = '';
                }
              }, 250);
            } else {
              setConfigGeneralInfoDialogMessage('The verification code is invalid.');
            }
          } else {
            setConfigGeneralInfoDialogMessage('Failed to verify verification code: ' + userMessage);
          }
        }
      );
    } else {
      if (typeof fieldValueNewPassword === 'undefined' || fieldValueNewPassword.trim() === '') {
        setConfigGeneralInfoDialogMessage('Please enter your new password.');
        return;
      } else if (
        !/^([a-zA-Z0-9\!\@\#\$\%\^\&\*\(\)\_\-\;\:]{8,40})$/.test(fieldValueNewPassword.trim())
      ) {
        setConfigGeneralInfoDialogMessage('New password invalid.');
        return;
      } else if (
        typeof fieldValueConfirmNewPassword === 'undefined' ||
        fieldValueConfirmNewPassword.trim() === ''
      ) {
        setConfigGeneralInfoDialogMessage('Please confirm your new password.');
        return;
      } else if (
        !/^([a-zA-Z0-9\!\@\#\$\%\^\&\*\(\)\_\-\;\:]{8,40})$/.test(fieldValueConfirmNewPassword.trim())
      ) {
        setConfigGeneralInfoDialogMessage('Password invalid.');
        return;
      } else if (fieldValueNewPassword.trim() !== fieldValueConfirmNewPassword.trim()) {
        setConfigGeneralInfoDialogMessage('Confirm password does not match.');
        return;
      }

      const updatedUser = { password: fieldValueNewPassword.trim() };
      setStatusIsMakingRequest(true);
      EjfApi.makeUpdateUserUsingVerificationCodeRequestAsync(
        updatedUser,
        fieldValueAccountTypeRadioButtonValue,
        fieldValueVerificationCode,
        componentValueUserSavedEmailAddress,
        (success, responseBodyJson, userMessage) => {
          setStatusIsMakingRequest(false);
          if (success) {
            if (responseBodyJson.status === 'OK') {
              setConfigGeneralInfoDialogMessage('Your password has been updated.');
            } else {
              setConfigGeneralInfoDialogMessage(
                'Failed to update your password. Server returned non-OK status.'
              );
            }
          } else {
            setConfigGeneralInfoDialogMessage('Failed to update password: ' + userMessage);
          }
        }
      );
    }
  };

  return (
    <>
      <Seo title="Forgot password" />
      {typeof configGeneralInfoDialogMessage !== 'undefined' && (
        <GeneralInfoDialog
          message={configGeneralInfoDialogMessage}
          handleClose={() => {
            setConfigGeneralInfoDialogMessage(undefined);
            if (configGeneralInfoDialogMessage.includes('has been updated')) {
              router.push(paths.auth.login);
            }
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
                Forgot your password?
              </Typography>
              <Typography
                color="text.secondary"
                variant="body2"
              >
                We&apos;ll email you a verification code to reset it.
              </Typography>
            </Stack>

            <Stepper
              activeStep={activeStep}
              alternativeLabel
              sx={{ '& .MuiStepLabel-label': { fontSize: 12 } }}
            >
              {STEPS.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            <form
              noValidate
              onSubmit={formik.handleSubmit}
            >
              <Stack spacing={2.5}>
                {!statusDidRequestNewVerificationCode && (
                  <>
                    <Stack spacing={1.25}>
                      <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary', fontWeight: 600, letterSpacing: 0.5 }}
                      >
                        ACCOUNT TYPE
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
                    <TextField
                      autoFocus
                      label="Username or email"
                      name="usernameOrEmailAddress"
                      error={!!(formik.submitCount > 0 && formik.errors.usernameOrEmailAddress)}
                      fullWidth
                      helperText={formik.submitCount > 0 && formik.errors.usernameOrEmailAddress}
                      onBlur={formik.handleBlur}
                      onChange={(event) => {
                        setFieldValueUserNameOrEmailAddress(event.target.value);
                        formik.setFieldValue('usernameOrEmailAddress', event.target.value);
                        setStatusIsMakingRequest(false);
                      }}
                      value={fieldValueUserNameOrEmailAddress}
                    />
                  </>
                )}

                {statusDidRequestNewVerificationCode && !statusDidVerifyNewVerificationCode && (
                  <>
                    <Typography
                      color="text.secondary"
                      variant="body2"
                    >
                      Enter the 6-digit verification code we sent to your email.
                    </Typography>
                    <TextField
                      autoFocus
                      label="Verification code"
                      name="verificationCode"
                      inputProps={{ inputMode: 'numeric', maxLength: 6 }}
                      error={
                        !!(formik.submitCount > 0 && formik.errors.verificationCode)
                      }
                      fullWidth
                      helperText={
                        formik.submitCount > 0 && formik.errors.verificationCode
                      }
                      onBlur={formik.handleBlur}
                      onChange={(event) => {
                        const valueFrmtd = event.target.value.replace(/[^0-9]/g, '');
                        setFieldValueVerificationCode(valueFrmtd);
                        formik.setFieldValue('verificationCode', valueFrmtd);
                        setStatusIsMakingRequest(false);
                      }}
                      value={fieldValueVerificationCode}
                    />
                  </>
                )}

                {statusDidVerifyNewVerificationCode && (
                  <>
                    <Typography
                      color="text.secondary"
                      variant="body2"
                    >
                      Set a new password. Use 8 or more characters.
                    </Typography>
                    <TextField
                      autoFocus
                      label="New password"
                      name="newPassword"
                      type="password"
                      error={!!(formik.submitCount > 0 && formik.errors.newPassword)}
                      fullWidth
                      helperText={formik.submitCount > 0 && formik.errors.newPassword}
                      onBlur={formik.handleBlur}
                      onChange={(event) => {
                        setFieldValueNewPassword(event.target.value);
                        formik.setFieldValue('newPassword', event.target.value);
                      }}
                      value={fieldValueNewPassword}
                    />
                    <TextField
                      inputRef={refConfirmPasswordTextField}
                      label="Confirm password"
                      name="confirmPassword"
                      type="password"
                      error={!!(formik.submitCount > 0 && formik.errors.confirmPassword)}
                      fullWidth
                      helperText={formik.submitCount > 0 && formik.errors.confirmPassword}
                      onBlur={formik.handleBlur}
                      onChange={(event) => {
                        setFieldValueConfirmNewPassword(event.target.value);
                        formik.setFieldValue('confirmPassword', event.target.value);
                      }}
                      value={fieldValueConfirmNewPassword}
                    />
                  </>
                )}

                <Button
                  disabled={statusIsMakingRequest}
                  fullWidth
                  size="large"
                  type="submit"
                  variant="contained"
                  color="primary"
                  onClick={handleSubmit}
                  sx={{ mt: 1, fontWeight: 600, py: 1.5 }}
                >
                  {statusIsMakingRequest ? 'Please wait…' : buttonText}
                </Button>
              </Stack>
            </form>

            <Typography
              color="text.secondary"
              variant="body2"
              sx={{ textAlign: 'center' }}
            >
              Remembered your password?{' '}
              <Link
                component={RouterLink}
                href={paths.auth.login}
                underline="hover"
                variant="subtitle2"
              >
                Back to log in
              </Link>
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </>
  );
};

Page.getLayout = (page) => <AuthLayout>{page}</AuthLayout>;

export default Page;
