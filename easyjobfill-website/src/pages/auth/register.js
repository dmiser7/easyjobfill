import { useState } from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import FormHelperText from '@mui/material/FormHelperText';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReduxStore from 'src/database/new/redux-store';
import { RouterLink } from 'src/ui/components/router-link';
import { Seo } from 'src/ui/components/seo';
import RecruiterAgreementSnippet from 'src/ui/components/recruiter-agreement-snippet';
import SearchFirmAgreementSnippet from 'src/ui/components/search-firm-agreement-snippet';
import EmployeeAgreementSnippet from 'src/ui/components/employee-agreement-snippet';
import { GeneralInfoDialog } from 'src/ui/components/general-info-dialog';
import { useMounted } from 'src/ui/hooks/use-mounted';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { useRouter } from 'src/ui/hooks/use-router';
import { useSearchParams } from 'src/ui/hooks/use-search-params';
import { Layout as AuthLayout } from 'src/ui/layouts/auth/classic-layout';
import { paths } from 'src/paths';
import { RestApiConstants } from 'src/rest-api/new';

import { getAttribution, trackEvent } from 'src/utils/new/signup-attribution';
const initialValues = {
  submit: null,
};

const NAME_REGEXP = /^([a-zA-Z\-\s]{3,})$/;
const PHONE_NUMBER_REGEXP =
  /^((\\+[1-9]{1,4}[ \\-]*)|(\\([0-9]{2,3}\\)[ \\-]*)|([0-9]{2,4})[ \\-]*)*?[0-9]{3,4}?[ \\-]*[0-9]{3,4}?$/;
const validationSchema = Yup.object({
  name: Yup.string()
    .label('Name')
    .min(4)
    .max(80)
    .matches(NAME_REGEXP, 'Name is invalid')
    .required('Name is required'),
  emailAddress: Yup.string()
    .label('Email Address')
    .label('Email address')
    .email('Must be a valid email')
    .max(255)
    .required('Email address is required'),
  phoneNumber: Yup.string()
    .label('Phone Number')
    .label('Phone number')
    .matches(PHONE_NUMBER_REGEXP, 'Phone number is invalid')
    .required('Phone number is required'),
  companyName: Yup.string()
    .label('Company Name')
    .label('Company name')
    .min(2)
    .max(40)
    .matches(/^([a-zA-Z0-9 ,.\-']+)$/, 'Company name is invalid')
    .required('Company name is required'),
  username: Yup.string()
    .label('Username')
    .min(4)
    .max(40)
    .matches(/^([a-zA-Z0-9]+)$/, 'Username is invalid')
    .required('Username is required'),
  password: Yup.string()
    .label('Password')
    .min(8)
    .max(40)
    .matches(/^([a-zA-Z0-9\!\@\#\$\%\^\&\*\(\)\_\-\;\:]+)$/, 'Password is invalid')
    .required('Password is required'),
  policy: Yup.boolean().label('Policy').oneOf([true], 'This field must be checked'),
});

const NUMBER_OF_EMPLOYEES_RANGES = Object.freeze([
  { key: '0-10', label: '0 - 10' },
  { key: '11-50', label: '11 - 50' },
  { key: '51-200', label: '51 - 200' },
  { key: '201-500', label: '201 - 500' },
  { key: '501-1000', label: '501 - 1000' },
  { key: '1001-5000', label: '1001 - 5000' },
  { key: '5001-10000', label: '5001 - 10,000' },
  { key: '10001+', label: '10,001+' },
]);

const ROLE_COPY = {
  recruiter: {
    title: 'Create your recruiter account',
    subhead: 'Free training, hands-on onboarding, and access to vetted active job listings.',
  },
  employee: {
    title: 'Create your employer account',
    subhead: 'Post unlimited jobs at no upfront cost. Pay only on successful hire.',
  },
  'search-firm': {
    title: 'Create your search firm account',
    subhead: 'Bring your existing clients to a platform that handles sourcing and tracking.',
  },
};

const normalizeAccountType = (raw) => {
  if (!raw) return 'recruiter';
  if (raw === 'employer') return 'employee';
  return raw;
};

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQueryParamReturnTo = searchParams.get('returnTo');

  const [accountType, setAccountType] = useState(
    normalizeAccountType(searchParams.get('accountType'))
  );
  const [statusWasCreateAccountRequestSuccessful, setStatusWasCreateAccountRequestSuccessful] =
    useState(false);
  const [generalInfoDialogMessage, setGeneralInfoDialogMessage] = useState(null);
  const [generalInfoDialogComponent, setGeneralInfoDialogComponent] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldValueName, setFieldValueName] = useState();
  const [fieldValueEmailAddress, setFieldValueEmailAddress] = useState();
  const [fieldValuePhoneNumber, setFieldValuePhoneNumber] = useState();
  const [fieldValueCompanyName, setFieldValueCompanyName] = useState();
  const [fieldValueDropdownNumberOfEmployees, setFieldValueDropdownNumberOfEmployees] =
    useState('');
  const [fieldValueUserName, setFieldValueUserName] = useState();
  const [fieldValuePassword, setFieldValuePassword] = useState();
  const [fieldValueTermsOfUseCheckboxChecked, setFieldValueTermsOfUseCheckboxChecked] =
    useState(false);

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

  const showCompanyFields = accountType === 'employee' || accountType === 'search-firm';
  const roleCopy = ROLE_COPY[accountType] || {
    title: 'Create your account',
    subhead: 'Pick a role below to get started.',
  };

  const handleAccountTypeChange = (_event, value) => {
    if (value === null) return; // toggle deselect guard
    setAccountType(value);
    setFieldValueTermsOfUseCheckboxChecked(false); // reset since terms differ per role
  };

  const handleAgreementClick = () => {
    if (accountType === 'employee') {
      setGeneralInfoDialogComponent(<EmployeeAgreementSnippet />);
    } else if (accountType === 'search-firm') {
      setGeneralInfoDialogComponent(<SearchFirmAgreementSnippet />);
    } else if (accountType === 'recruiter') {
      setGeneralInfoDialogComponent(<RecruiterAgreementSnippet />);
    }
  };

  const handleSubmit = () => {
    if (
      typeof fieldValueName === 'undefined' ||
      fieldValueName === '' ||
      typeof fieldValueEmailAddress === 'undefined' ||
      fieldValueEmailAddress === '' ||
      typeof fieldValuePhoneNumber === 'undefined' ||
      fieldValuePhoneNumber === '' ||
      typeof fieldValueUserName === 'undefined' ||
      fieldValueUserName === '' ||
      typeof fieldValuePassword === 'undefined' ||
      fieldValuePassword === ''
    ) {
      setGeneralInfoDialogMessage('Please fill out all fields.');
      return;
    }
    if (!fieldValueName.includes(' ')) {
      setGeneralInfoDialogMessage('Please enter your full name.');
      return;
    }
    if (!/^([a-zA-Z0-9]{4,30})$/.test(fieldValueUserName)) {
      setGeneralInfoDialogMessage('Username invalid.');
      return;
    }
    if (!/^([a-zA-Z0-9\!\@\#\$\%\^\&\*\(\)\_\-\;\:]{8,40})$/.test(fieldValuePassword)) {
      setGeneralInfoDialogMessage('Password invalid.');
      return;
    }

    if (accountType === 'recruiter') {
      if (!(Object.keys(formik.errors).length === 1 && 'companyName' in formik.errors)) {
        return;
      }
    } else if (Object.keys(formik.errors).length > 0) {
      return;
    }

    const phoneNumberFrmtd = fieldValuePhoneNumber.replace(/[^0-9]/g, '');
    if (!/^([0-9]{10})$/.test(phoneNumberFrmtd)) {
      setGeneralInfoDialogMessage('Phone number invalid.');
      return;
    }

    if (showCompanyFields) {
      if (
        typeof fieldValueCompanyName === 'undefined' ||
        fieldValueCompanyName === '' ||
        typeof fieldValueDropdownNumberOfEmployees === 'undefined' ||
        fieldValueDropdownNumberOfEmployees === ''
      ) {
        setGeneralInfoDialogMessage('Please fill out all fields.');
        return;
      }
    }

    const nameFrmtd = fieldValueName.replace(/\s{2,}/g, ' ').trim();
    const firstAndLastName = nameFrmtd.split(/\s(.*)/s);
    const requestObject = {
      user: {
        name: fieldValueUserName,
        password: fieldValuePassword,
        firstName:
          firstAndLastName[0].charAt(0).toUpperCase() + firstAndLastName[0].substring(1),
        lastName:
          firstAndLastName[1].charAt(0).toUpperCase() + firstAndLastName[1].substring(1),
        countryCode: 1,
        phoneNumber: phoneNumberFrmtd,
        emailAddress: fieldValueEmailAddress,
      },
    };
    // Where this visitor first came from, for the admin's sign-up numbers.
    const signupSource = getAttribution();
    if (signupSource) {
      requestObject.signupSource = signupSource;
    }
    if (showCompanyFields) {
      requestObject.company = {
        name:
          fieldValueCompanyName.charAt(0).toUpperCase() + fieldValueCompanyName.substring(1),
        numberOfEmployeesRange: fieldValueDropdownNumberOfEmployees,
      };
    }
    let accountTypeFrmtd = accountType;
    if (accountType === 'search-firm') {
      accountTypeFrmtd = 'search_firm';
    }
    EjfApi.makeAddAndLogInUserRequestAsync(
      accountTypeFrmtd,
      requestObject,
      (success, responseBodyJson, userMessage) => {
        if (success && typeof responseBodyJson !== 'undefined') {
          setStatusWasCreateAccountRequestSuccessful(true);
          trackEvent('sign_up', { accountType: accountTypeFrmtd });
          setGeneralInfoDialogMessage('Account created successfully.');
        } else {
          setGeneralInfoDialogMessage('Failed to create account: ' + userMessage);
        }
      }
    );
  };

  return (
    <>
      <Seo title="Sign up" />
      {(generalInfoDialogMessage !== null || generalInfoDialogComponent != null) && (
        <GeneralInfoDialog
          message={generalInfoDialogMessage}
          contentComponent={generalInfoDialogComponent}
          handleClose={() => {
            setGeneralInfoDialogMessage(null);
            setGeneralInfoDialogComponent(null);
            if (statusWasCreateAccountRequestSuccessful) {
              // New recruiters choose a paid plan first (there is no Free plan any more).
              router.push(
                accountType === 'recruiter'
                  ? paths.dashboard.subscriptions.index
                  : paths.dashboard.index
              );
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
                {roleCopy.title}
              </Typography>
              <Typography
                color="text.secondary"
                variant="body2"
              >
                {roleCopy.subhead}
              </Typography>
            </Stack>

            <Stack spacing={1.25}>
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', fontWeight: 600, letterSpacing: 0.5 }}
              >
                I&apos;M SIGNING UP AS
              </Typography>
              <ToggleButtonGroup
                value={accountType}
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
                <ToggleButton value="recruiter">Recruiter</ToggleButton>
                <ToggleButton value="employee">Employer</ToggleButton>
                <ToggleButton value="search-firm">Search Firm</ToggleButton>
              </ToggleButtonGroup>
            </Stack>

            <form
              noValidate
              onSubmit={formik.handleSubmit}
            >
              <Stack spacing={3.5}>
                <Stack spacing={1.5}>
                  <Typography
                    variant="overline"
                    sx={{ color: 'text.secondary', fontWeight: 700, letterSpacing: 0.5 }}
                  >
                    YOUR DETAILS
                  </Typography>
                  <Stack spacing={2.5}>
                    <TextField
                      autoFocus
                      label="Full name"
                      name="name"
                      error={!!(formik.submitCount > 0 && formik.errors.name)}
                      fullWidth
                      helperText={formik.submitCount > 0 && formik.errors.name}
                      onBlur={formik.handleBlur}
                      onChange={(event) => {
                        setFieldValueName(event.target.value);
                        formik.setFieldValue('name', event.target.value);
                      }}
                      value={fieldValueName}
                    />
                    <TextField
                      label="Email address"
                      name="emailAddress"
                      type="email"
                      error={!!(formik.submitCount > 0 && formik.errors.emailAddress)}
                      fullWidth
                      helperText={formik.submitCount > 0 && formik.errors.emailAddress}
                      onBlur={formik.handleBlur}
                      onChange={(event) => {
                        setFieldValueEmailAddress(event.target.value);
                        formik.setFieldValue('emailAddress', event.target.value);
                      }}
                      value={fieldValueEmailAddress}
                    />
                    <TextField
                      label="Phone number"
                      name="phoneNumber"
                      type="tel"
                      error={!!(formik.submitCount > 0 && formik.errors.phoneNumber)}
                      fullWidth
                      helperText={formik.submitCount > 0 && formik.errors.phoneNumber}
                      onBlur={formik.handleBlur}
                      onChange={(event) => {
                        setFieldValuePhoneNumber(event.target.value);
                        formik.setFieldValue('phoneNumber', event.target.value);
                      }}
                      value={fieldValuePhoneNumber}
                    />
                  </Stack>
                </Stack>

                {showCompanyFields && (
                  <>
                    <Divider />
                    <Stack spacing={1.5}>
                      <Typography
                        variant="overline"
                        sx={{ color: 'text.secondary', fontWeight: 700, letterSpacing: 0.5 }}
                      >
                        COMPANY
                      </Typography>
                      <Stack spacing={2.5}>
                        <TextField
                          label="Company name"
                          name="companyName"
                          error={!!(formik.submitCount > 0 && formik.errors.companyName)}
                          fullWidth
                          helperText={formik.submitCount > 0 && formik.errors.companyName}
                          onBlur={formik.handleBlur}
                          onChange={(event) => {
                            setFieldValueCompanyName(event.target.value);
                            formik.setFieldValue('companyName', event.target.value);
                          }}
                          value={fieldValueCompanyName}
                        />
                        <FormControl fullWidth>
                          <InputLabel id="dropdown-select-number-of-employees-ranges-label">
                            Number of employees
                          </InputLabel>
                          <Select
                            labelId="dropdown-select-number-of-employees-ranges-label"
                            id="dropdown-select-number-of-employees-ranges"
                            value={fieldValueDropdownNumberOfEmployees}
                            label="Number of employees"
                            onChange={(event) => {
                              setFieldValueDropdownNumberOfEmployees(event.target.value);
                            }}
                          >
                            {NUMBER_OF_EMPLOYEES_RANGES.map((item) => (
                              <MenuItem
                                key={item.key}
                                value={item.key}
                              >
                                {item.label}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Stack>
                    </Stack>
                  </>
                )}

                <Divider />

                <Stack spacing={1.5}>
                  <Typography
                    variant="overline"
                    sx={{ color: 'text.secondary', fontWeight: 700, letterSpacing: 0.5 }}
                  >
                    ACCOUNT
                  </Typography>
                  <Stack spacing={2.5}>
                    <TextField
                      label="Username"
                      name="username"
                      error={!!(formik.submitCount > 0 && formik.errors.username)}
                      fullWidth
                      helperText={formik.submitCount > 0 && formik.errors.username}
                      onBlur={formik.handleBlur}
                      onChange={(event) => {
                        setFieldValueUserName(event.target.value);
                        formik.setFieldValue('username', event.target.value);
                      }}
                      value={fieldValueUserName}
                    />
                    <TextField
                      label="Password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      error={!!(formik.submitCount > 0 && formik.errors.password)}
                      inputProps={{
                        autoComplete: 'new-password',
                        form: { autoComplete: 'off' },
                      }}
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
                      fullWidth
                      helperText={
                        (formik.submitCount > 0 && formik.errors.password) ||
                        '8+ characters, letters and numbers'
                      }
                      onBlur={formik.handleBlur}
                      onChange={(event) => {
                        setFieldValuePassword(event.target.value);
                        formik.setFieldValue('password', event.target.value);
                      }}
                      value={fieldValuePassword}
                    />
                  </Stack>
                </Stack>

                <FormControlLabel
                  sx={{ mt: 0, alignItems: 'flex-start' }}
                  control={
                    <Checkbox
                      sx={{ pt: 0 }}
                      checked={fieldValueTermsOfUseCheckboxChecked}
                      onChange={(event) => {
                        setFieldValueTermsOfUseCheckboxChecked(event.target.checked);
                        formik.setFieldValue('termsOfUseCheckbox', event.target.value);
                      }}
                    />
                  }
                  label={
                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      I agree to the{' '}
                      <Link
                        component="button"
                        type="button"
                        onClick={handleAgreementClick}
                        underline="hover"
                        variant="subtitle2"
                      >
                        Terms of Use and fees
                      </Link>
                      .
                    </Typography>
                  }
                />

                {formik.errors.submit && (
                  <FormHelperText error>{formik.errors.submit}</FormHelperText>
                )}
                <Button
                  disabled={formik.isSubmitting || !fieldValueTermsOfUseCheckboxChecked}
                  fullWidth
                  size="large"
                  type="submit"
                  variant="contained"
                  color="primary"
                  onClick={handleSubmit}
                  sx={{ fontWeight: 600, py: 1.5 }}
                >
                  Create account
                </Button>
              </Stack>
            </form>

            <Typography
              color="text.secondary"
              variant="body2"
              sx={{ textAlign: 'center' }}
            >
              Already have an account?{' '}
              <Link
                component={RouterLink}
                href={paths.auth.login}
                underline="hover"
                variant="subtitle2"
              >
                Log in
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
